<?php
header('Content-Type: application/json');

// Database connection settings
$host = "localhost";        // Change if needed (e.g., 127.0.0.1)
$username = "jagrudow_newjagrudow";         // Your DB username
$password = "GXfE8+p,hBKp";             // Your DB password
$database = "jagrudow_gurukul";      // Your DB name
// Connect to MySQL
$conn = new mysqli($host, $username, $password, $database);

// Connection check
if ($conn->connect_error) {
	http_response_code(500);
	echo json_encode(["error" => "Database connection failed: " . $conn->connect_error]);
	exit;
}

// Handle HTTP method
$method = $_SERVER['REQUEST_METHOD'];
if ($method === 'GET') {
	// Check if 'name' query param exists
	if (isset($_GET['name']) && !empty($_GET['name'])) {
		$name = $_GET['name'];

		// Use prepared statement to prevent SQL injection
		$stmt = $conn->prepare("SELECT * FROM course WHERE Name = ?");
		$stmt->bind_param("s", $name);
		$stmt->execute();
		$result = $stmt->get_result();

		if ($result && $result->num_rows > 0) {
			$course = $result->fetch_assoc();
			echo json_encode($course, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
		} else {
			http_response_code(404);
			echo json_encode(["message" => "Course not found"]);
		}
		$stmt->close();
	} else {
		// Return all courses
		$sql = "SELECT * FROM course";
		$result = $conn->query($sql);

		if ($result && $result->num_rows > 0) {
			$courses = [];
			while ($row = $result->fetch_assoc()) {
				$courses[] = $row;
			}
			echo json_encode($courses, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
		} else {
			echo json_encode([]);
		}
	}

} elseif ($method === 'POST') {
	$data = json_decode(file_get_contents("php://input"), true);
	echo json_encode(["you_sent" => $data]);
} else {
	http_response_code(405);
	echo json_encode(["error" => "Method not allowed"]);
}

$conn->close();
?>