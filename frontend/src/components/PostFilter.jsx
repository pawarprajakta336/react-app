function PostFilter({
  search,
  status,
  onSearchChange,
  onStatusChange
}) {

  return (
    <div className="post-filters">

      <div className="filter-group">

        <label htmlFor="search-posts">
          Search Posts
        </label>

        <input
          id="search-posts"
          type="search"
          placeholder="Search title, content or author..."
          value={search}
          onChange={(event) =>
            onSearchChange(event.target.value)
          }
        />

      </div>

      <div className="filter-group">

        <label htmlFor="filter-status">
          Status
        </label>

        <select
          id="filter-status"
          value={status}
          onChange={(event) =>
            onStatusChange(event.target.value)
          }
        >
          <option value="all">
            All Statuses
          </option>

          <option value="published">
            Published
          </option>

          <option value="draft">
            Draft
          </option>

        </select>

      </div>

    </div>
  );
}

export default PostFilter;