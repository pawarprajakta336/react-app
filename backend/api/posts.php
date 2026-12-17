<?php

header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: http://localhost:5174");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// Handle preflight request
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

try {

    require_once __DIR__ . "/../config/database.php";

    $method = $_SERVER["REQUEST_METHOD"];

    switch ($method) {

        case "GET":

            $sql = "SELECT * FROM posts ORDER BY id DESC";

            $stmt = $pdo->prepare($sql);
            $stmt->execute();

            $posts = $stmt->fetchAll();

            echo json_encode([
                "success" => true,
                "data" => $posts,
                "total" => count($posts)
            ]);

            break;

        case "POST":

            // Read JSON request body
            $data = json_decode(
                file_get_contents("php://input"),
                true
            );

            if (!is_array($data)) {
                http_response_code(400);

                echo json_encode([
                    "success" => false,
                    "message" => "Invalid JSON request"
                ]);

                exit;
            }

            // Validate required fields
            foreach (["title", "content", "author", "status"] as $field) {

                if (
                    !isset($data[$field]) ||
                    !is_string($data[$field]) ||
                    trim($data[$field]) === ""
                ) {
                    http_response_code(422);

                    echo json_encode([
                        "success" => false,
                        "message" => "$field is required"
                    ]);

                    exit;
                }
            }

            $title = trim($data["title"]);
            $content = trim($data["content"]);
            $author = trim($data["author"]);
            $status = $data["status"];

            // Temporary user ID for local demo
            $userId = 1;

            if (!in_array($status, ["draft", "published"], true)) {

                http_response_code(422);

                echo json_encode([
                    "success" => false,
                    "message" => "Invalid post status"
                ]);

                exit;
            }

            // Insert post
            $sql = "INSERT INTO posts
                    (
                        title,
                        content,
                        status,
                        author,
                        user_id,
                        created_at,
                        updated_at
                    )
                    VALUES
                    (
                        :title,
                        :content,
                        :status,
                        :author,
                        :user_id,
                        NOW(),
                        NOW()
                    )";

            $stmt = $pdo->prepare($sql);

            $stmt->execute([
                ":title" => $title,
                ":content" => $content,
                ":status" => $status,
                ":author" => $author,
                ":user_id" => $userId
            ]);

            // Get newly created post ID
            $postId = $pdo->lastInsertId();

            // Fetch newly created record
            $stmt = $pdo->prepare(
                "SELECT * FROM posts WHERE id = :id"
            );

            $stmt->execute([
                ":id" => $postId
            ]);

            $post = $stmt->fetch();

            http_response_code(201);

            echo json_encode([
                "success" => true,
                "message" => "Post created successfully",
                "data" => $post
            ]);

            break;
        case "PUT":

        $data = json_decode(
            file_get_contents("php://input"),
            true
        );

        $id = filter_var(
            $data["id"] ?? null,
            FILTER_VALIDATE_INT,
            ["options" => ["min_range" => 1]]
        );

        if (!$id) {
            http_response_code(422);

            echo json_encode([
                "success" => false,
                "message" => "Valid post ID is required"
            ]);

            exit;
        }

        // Validate required fields
        foreach (["title", "content", "author", "status"] as $field) {

            if (
                !isset($data[$field]) ||
                !is_string($data[$field]) ||
                trim($data[$field]) === ""
            ) {
                http_response_code(422);

                echo json_encode([
                    "success" => false,
                    "message" => "$field is required"
                ]);

                exit;
            }
        }

        if (!in_array($data["status"], ["draft", "published"], true)) {
            http_response_code(422);

            echo json_encode([
                "success" => false,
                "message" => "Invalid post status"
            ]);

            exit;
        }

        // Update existing post
        $sql = "UPDATE posts SET
                    title = :title,
                    content = :content,
                    status = :status,
                    author = :author,
                    updated_at = NOW()
                WHERE id = :id";

        $stmt = $pdo->prepare($sql);

        $stmt->execute([
            ":title" => trim($data["title"]),
            ":content" => trim($data["content"]),
            ":status" => $data["status"],
            ":author" => trim($data["author"]),
            ":id" => $id
        ]);

        // Fetch updated record
        $stmt = $pdo->prepare(
            "SELECT * FROM posts WHERE id = :id"
        );

        $stmt->execute([":id" => $id]);

        $post = $stmt->fetch();

        if (!$post) {
            http_response_code(404);

            echo json_encode([
                "success" => false,
                "message" => "Post not found"
            ]);

            exit;
        }

        echo json_encode([
            "success" => true,
            "message" => "Post updated successfully",
            "data" => $post
        ]);

        break;

        case "DELETE":

        $id = filter_var(
            $_GET["id"] ?? null,
            FILTER_VALIDATE_INT,
            ["options" => ["min_range" => 1]]
        );

        if (!$id) {
            http_response_code(422);

            echo json_encode([
                "success" => false,
                "message" => "Valid post ID is required"
            ]);

            exit;
        }

        $stmt = $pdo->prepare(
            "DELETE FROM posts WHERE id = :id"
        );

        $stmt->execute([":id" => $id]);

        if ($stmt->rowCount() === 0) {

            http_response_code(404);

            echo json_encode([
                "success" => false,
                "message" => "Post not found"
            ]);

            exit;
        }

        echo json_encode([
            "success" => true,
            "message" => "Post deleted successfully",
            "data" => ["id" => $id]
        ]);

        break;

        default:

            http_response_code(405);

            echo json_encode([
                "success" => false,
                "message" => "Method not allowed"
            ]);

        break;
    }

} catch (Throwable $e) {

    error_log($e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Something went wrong"
    ]);
}