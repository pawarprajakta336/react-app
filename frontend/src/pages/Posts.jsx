import {
  useState,
  useRef,
  useEffect,
  useMemo,
  useCallback
} from "react";

import PostList from "../components/PostList";
import PostForm from "../components/PostForm";
import PostFilter from "../components/PostFilter";
import Pagination from "../components/Pagination";

import { usePosts } from "../hooks/usePosts";


function Posts() {

  const {
    posts,
    fetchPosts,
    removePost,
    loading,
    error,
    isPending,
    mutationError,
    clearMutationError
  } = usePosts();


  // Form state
  const [showForm, setShowForm] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);


  // Filter state
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");


  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);


  const formRef = useRef(null);


  // =====================================
  // STATISTICS USING useMemo
  // =====================================

  const statistics = useMemo(() => {

    return {
      total: posts.length,

      published: posts.filter(
        (post) => post.status === "published"
      ).length,

      draft: posts.filter(
        (post) => post.status === "draft"
      ).length
    };

  }, [posts]);


  // =====================================
  // SEARCH AND FILTER USING useMemo
  // =====================================

  const filteredPosts = useMemo(() => {

    const keyword = search.trim().toLowerCase();

    return posts.filter((post) => {

      const matchesSearch =
        post.title?.toLowerCase().includes(keyword) ||
        post.content?.toLowerCase().includes(keyword) ||
        post.author?.toLowerCase().includes(keyword);

      const matchesStatus =
        status === "all" ||
        post.status === status;

      return matchesSearch && matchesStatus;

    });

  }, [posts, search, status]);


  // =====================================
  // PAGINATION USING useMemo
  // =====================================

  const totalPages = Math.max(
    1,
    Math.ceil(filteredPosts.length / pageSize)
  );

  const activePage = Math.min(
    currentPage,
    totalPages
  );

  const visiblePosts = useMemo(() => {

    const startIndex =
      (activePage - 1) * pageSize;

    return filteredPosts.slice(
      startIndex,
      startIndex + pageSize
    );

  }, [filteredPosts, activePage, pageSize]);


  // =====================================
  // FORM FOCUS
  // =====================================

  useEffect(() => {

    if (showForm) {
      formRef.current?.focusTitle();
    }

  }, [showForm, selectedPost]);


  // =====================================
  // EVENT HANDLERS USING useCallback
  // =====================================

  const handleAddPost = useCallback(() => {

    clearMutationError();

    setSelectedPost(null);
    setSearch("");
    setStatus("all");
    setCurrentPage(1);
    setShowForm(true);

  }, [clearMutationError]);


  const handleEditPost = useCallback((post) => {

    clearMutationError();

    setSelectedPost(post);
    setShowForm(true);

  }, [clearMutationError]);


  const handleCloseForm = useCallback(() => {

    setShowForm(false);
    setSelectedPost(null);
    clearMutationError();

  }, [clearMutationError]);


  const handleDeletePost = useCallback((post) => {

    const confirmed = window.confirm(
      `Are you sure you want to delete "${post.title}"?`
    );

    if (!confirmed) {
      return;
    }

    if (selectedPost?.id === post.id) {
      handleCloseForm();
    }

    removePost(post.id);

  }, [removePost, selectedPost, handleCloseForm]);


  const handleSearchChange = useCallback((value) => {

    setSearch(value);
    setCurrentPage(1);

  }, []);


  const handleStatusChange = useCallback((value) => {

    setStatus(value);
    setCurrentPage(1);

  }, []);


  const handlePageSizeChange = useCallback((value) => {

    setPageSize(value);
    setCurrentPage(1);

  }, []);


  // =====================================
  // JSX
  // =====================================

  return (
    <section className="posts-section">

      <div className="posts-heading">

        <div>

          <h2>Posts Management</h2>

          <p className="posts-subtitle">
            Manage your database posts
          </p>

        </div>

        <div className="posts-actions">

          <button
            className="btn btn-outline"
            onClick={() => fetchPosts()}
            disabled={loading || isPending || showForm}
          >
            {loading ? "Loading..." : "Refresh Posts"}
          </button>

          <button
            className="btn btn-primary"
            onClick={handleAddPost}
            disabled={loading || isPending || showForm || Boolean(error)}
          >
            + Add Post
          </button>

        </div>

      </div>


      {/* Statistics */}

      <div className="stats-grid">

        <div className="posts-stats total-stats">

          <p>Total Posts</p>

          <h3>
            {statistics.total.toLocaleString()}
          </h3>

        </div>

        <div className="posts-stats published-stats">

          <p>Published</p>

          <h3>
            {statistics.published.toLocaleString()}
          </h3>

        </div>

        <div className="posts-stats draft-stats">

          <p>Drafts</p>

          <h3>
            {statistics.draft.toLocaleString()}
          </h3>

        </div>

      </div>


      {/* Error message */}

      {mutationError && !showForm && (
        <p className="error-message" role="alert">
          {mutationError}
        </p>
      )}


      {/* Add/Edit form */}

      {showForm && (

        <>

          <div className="form-toolbar">

            <button
              className="btn btn-outline"
              onClick={() =>
                formRef.current?.focusTitle()
              }
              disabled={isPending}
            >
              Focus Title
            </button>

            <button
              className="btn btn-outline"
              onClick={() =>
                formRef.current?.resetForm()
              }
              disabled={isPending}
            >
              {selectedPost
                ? "Reset Form"
                : "Clear Form"}
            </button>

          </div>

          <PostForm
            key={selectedPost?.id ?? "new"}
            ref={formRef}
            post={selectedPost}
            onClose={handleCloseForm}
          />

        </>

      )}


      {/* Search and filter */}

      <PostFilter
        search={search}
        status={status}
        onSearchChange={handleSearchChange}
        onStatusChange={handleStatusChange}
      />


      {/* Posts table */}

      <PostList
        visiblePosts={visiblePosts}
        onEdit={handleEditPost}
        onDelete={handleDeletePost}
      />


      {/* Pagination */}

      {!loading && !error && (

        <Pagination
          currentPage={activePage}
          totalPages={totalPages}
          totalRecords={filteredPosts.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={handlePageSizeChange}
        />

      )}

    </section>
  );
}

export default Posts;