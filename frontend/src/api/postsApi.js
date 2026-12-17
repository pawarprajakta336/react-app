const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// GET API
export const getPosts = async (signal) => {

  const response = await fetch(
    `${API_BASE_URL}/posts.php`,
    { signal }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to fetch posts"
    );
  }

  return result.data;
};

// POST API
export const createPost = async (postData) => {

  const response = await fetch(
    `${API_BASE_URL}/posts.php`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify(postData)
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to create post"
    );
  }

  return result.data;
};

// UPDATE API
export const updatePost = async (postData) => {

  const response = await fetch(
    `${API_BASE_URL}/posts.php`,
    {
      method: "PUT",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify(postData)
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to update post"
    );
  }

  return result.data;
};


// DELETE API
export const deletePost = async (id) => {

  const response = await fetch(
    `${API_BASE_URL}/posts.php?id=${encodeURIComponent(id)}`,
    {
      method: "DELETE"
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to delete post"
    );
  }

  return result.data;
};