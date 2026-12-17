import { memo } from "react";
import { usePosts } from "../hooks/usePosts";

function PostList({ visiblePosts, onEdit, onDelete }) {

  const {
    loading,
    error,
    isPending
  } = usePosts();

  if (loading) {
    return <p>Loading posts...</p>;
  }

  if (error) {
    return <p className="error-message">{error}</p>;
  }

  if (visiblePosts.length === 0) {
    return <p>No posts found.</p>;
  }

  return (
    <div className="posts-table-wrapper">

      <table className="posts-table">

        <thead>
          <tr>
            <th>ID</th>
            <th>Title</th>
            <th>Content</th>
            <th>Status</th>
            <th>Author</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>

          {visiblePosts.map((post) => (

            <tr
              key={post.id}
              className={
                post.isOptimistic ? "optimistic-row" : ""
              }
            >

              <td>
                {String(post.id).startsWith("temp-")
                  ? "New"
                  : post.id}
              </td>

              <td>

                {post.title}

                {post.isOptimistic && (
                  <span className="saving-label">
                    Saving...
                  </span>
                )}

              </td>

              <td>
                {post.content?.substring(0, 80)}
              </td>

              <td>
                <span className={`status-${post.status}`}>
                  {post.status}
                </span>
              </td>

              <td>{post.author}</td>

              <td>

                <div className="table-actions">

                  <button
                    className="btn-edit"
                    onClick={() => onEdit(post)}
                    disabled={isPending || post.isOptimistic}
                  >
                    Edit
                  </button>

                  <button
                    className="btn-delete"
                    onClick={() => onDelete(post)}
                    disabled={isPending || post.isOptimistic}
                  >
                    Delete
                  </button>

                </div>

              </td>

            </tr>

          ))}

        </tbody>

      </table>

    </div>
  );
}

export default memo(PostList);