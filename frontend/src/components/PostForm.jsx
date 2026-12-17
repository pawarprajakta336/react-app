import {
  useState,
  useRef,
  useImperativeHandle
} from "react";

import { usePosts } from "../hooks/usePosts";


const initialForm = {
  title: "",
  content: "",
  status: "draft",
  author: ""
};


function PostForm({ ref, post, onClose }) {

  const isEdit = Boolean(post);

  const [formData, setFormData] = useState(() =>
    post
      ? {
          title: post.title,
          content: post.content,
          status: post.status,
          author: post.author
        }
      : { ...initialForm }
  );

  const titleRef = useRef(null);

  const {
    addPost,
    editPost,
    isPending,
    mutationError,
    clearMutationError
  } = usePosts();


  // Expose child methods to parent
  useImperativeHandle(ref, () => ({

    focusTitle() {
      titleRef.current?.focus();
    },

    resetForm() {

      setFormData(
        post
          ? {
              title: post.title,
              content: post.content,
              status: post.status,
              author: post.author
            }
          : { ...initialForm }
      );

      clearMutationError();

    }

  }), [post, clearMutationError]);


  // Handle input changes
  const handleChange = (event) => {

    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value
    }));

  };


  // Handle form submission
  const handleSubmit = (event) => {

    event.preventDefault();

    if (isPending) {
      return;
    }

    if (isEdit) {

      editPost(
        {
          ...formData,
          id: post.id
        },
        onClose
      );

    } else {

      addPost(formData, onClose);

    }

  };


  return (
    <div className="post-form-card">

      <h3>
        {isEdit ? "Edit Post" : "Add New Post"}
      </h3>

      {mutationError && (
        <p className="error-message" role="alert">
          {mutationError}
        </p>
      )}

      <form onSubmit={handleSubmit}>

        <div className="form-group">

          <label htmlFor="post-title">
            Title
          </label>

          <input
            id="post-title"
            ref={titleRef}
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Enter post title"
            required
            disabled={isPending}
          />

        </div>

        <div className="form-group">

          <label htmlFor="post-content">
            Content
          </label>

          <textarea
            id="post-content"
            name="content"
            value={formData.content}
            onChange={handleChange}
            rows="4"
            required
            disabled={isPending}
          />

        </div>

        <div className="form-row">

          <div className="form-group">

            <label htmlFor="post-author">
              Author
            </label>

            <input
              id="post-author"
              type="text"
              name="author"
              value={formData.author}
              onChange={handleChange}
              required
              disabled={isPending}
            />

          </div>

          <div className="form-group">

            <label htmlFor="post-status">
              Status
            </label>

            <select
              id="post-status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              disabled={isPending}
            >
              <option value="draft">
                Draft
              </option>

              <option value="published">
                Published
              </option>

            </select>

          </div>

        </div>

        <div className="form-actions">

          <button
            type="submit"
            className="btn btn-primary"
            disabled={isPending}
          >
            {isPending
              ? "Saving..."
              : isEdit
                ? "Update Post"
                : "Save Post"}
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={isPending}
          >
            Cancel
          </button>

        </div>

      </form>

    </div>
  );
}

export default PostForm;