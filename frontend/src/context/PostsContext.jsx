import {
  createContext,
  useState,
  useEffect,
  useCallback,
  useOptimistic,
  useTransition
} from "react";

import {
  getPosts,
  createPost,
  updatePost,
  deletePost
} from "../api/postsApi";

export const PostsContext = createContext(null);


// Optimistic reducer
function optimisticReducer(currentPosts, action) {

  switch (action.type) {

    case "ADD":
      return [
        action.post,
        ...currentPosts
      ];

    case "UPDATE":
      return currentPosts.map((post) =>
        post.id === action.post.id
          ? {
              ...post,
              ...action.post,
              isOptimistic: true
            }
          : post
      );

    case "DELETE":
      return currentPosts.filter(
        (post) => post.id !== action.id
      );

    default:
      return currentPosts;
  }
}


export function PostsProvider({ children }) {

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [mutationError, setMutationError] = useState(null);

  const [isPending, startTransition] = useTransition();

  const [optimisticPosts, dispatchOptimistic] =
    useOptimistic(posts, optimisticReducer);


  // Clear mutation error
  const clearMutationError = useCallback(() => {
    setMutationError(null);
  }, []);


  // READ
  const fetchPosts = useCallback(async (signal) => {

    try {

      setLoading(true);
      setError(null);

      const data = await getPosts(signal);

      if (!signal?.aborted) {
        setPosts(data);
      }

    } catch (err) {

      if (!signal?.aborted) {
        setError(err.message);
      }

    } finally {

      if (!signal?.aborted) {
        setLoading(false);
      }

    }

  }, []);


  useEffect(() => {

    const controller = new AbortController();

    fetchPosts(controller.signal);

    return () => controller.abort();

  }, [fetchPosts]);


  // CREATE
  const addPost = useCallback((postData, onSuccess) => {

    setMutationError(null);

    const temporaryPost = {
      ...postData,
      id: `temp-${crypto.randomUUID()}`,
      isOptimistic: true
    };

    startTransition(async () => {

      dispatchOptimistic({
        type: "ADD",
        post: temporaryPost
      });

      try {

        const savedPost = await createPost(postData);

        startTransition(() => {

          setPosts((previousPosts) => [
            savedPost,
            ...previousPosts
          ]);

          onSuccess?.();

        });

      } catch (err) {

        setMutationError(err.message);

      }

    });

  }, [dispatchOptimistic, startTransition]);


  // UPDATE
  const editPost = useCallback((postData, onSuccess) => {

    setMutationError(null);

    startTransition(async () => {

      dispatchOptimistic({
        type: "UPDATE",
        post: postData
      });

      try {

        const updatedPost = await updatePost(postData);

        startTransition(() => {

          setPosts((previousPosts) =>
            previousPosts.map((post) =>
              post.id === postData.id
                ? updatedPost
                : post
            )
          );

          onSuccess?.();

        });

      } catch (err) {

        setMutationError(err.message);

      }

    });

  }, [dispatchOptimistic, startTransition]);


  // DELETE
  const removePost = useCallback((id) => {

    setMutationError(null);

    startTransition(async () => {

      dispatchOptimistic({
        type: "DELETE",
        id
      });

      try {

        await deletePost(id);

        startTransition(() => {

          setPosts((previousPosts) =>
            previousPosts.filter(
              (post) => post.id !== id
            )
          );

        });

      } catch (err) {

        setMutationError(err.message);

      }

    });

  }, [dispatchOptimistic, startTransition]);


  return (
    <PostsContext.Provider
      value={{
        posts: optimisticPosts,
        loading,
        error,
        mutationError,
        isPending,
        fetchPosts,
        addPost,
        editPost,
        removePost,
        clearMutationError
      }}
    >
      {children}
    </PostsContext.Provider>
  );
}