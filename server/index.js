const express = require("express");
const { spawn } = require("child_process");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 5000;

// Middleware
app.use(cors({
  origin: "http://localhost:3000",
  methods: ["GET", "POST"],
}));
app.use(express.json());

// ✅ 1. Set correct path for output_videos (relative, not hardcoded)
const videosDir = path.join(__dirname, "../output_videos");

// ✅ 2. Serve static files properly under the same name your React expects
app.use("/output_videos", express.static(videosDir));

app.post("/api/generate", (req, res) => {
  const { text } = req.body;

  const timestamp = Date.now();
  const filename = `video_${timestamp}.mp4`;
  const outputPath = path.join(videosDir, filename);
  const publicUrl = `/output_videos/${filename}`;

  console.log("📤 Running Python pipeline for text:", text);
  console.log("📁 Output path:", outputPath);

  // ✅ 3. Use your venv Python executable and working ai_pipeline.py
  const pythonProcess = spawn(
    "D:\\ai video generator\\venv\\Scripts\\python.exe",
    [
      "D:\\ai video generator\\python\\ai_pipeline.py",
      "--text", text,
      "--output", outputPath,
    ],
    {
      env: { ...process.env, PYTHONIOENCODING: "utf-8" }, // avoids Unicode issues
    }
  );

  let pythonOutput = "";
  let pythonError = "";

  pythonProcess.stdout.on("data", (data) => {
    const msg = data.toString();
    pythonOutput += msg;
    console.log(`[PYTHON STDOUT]: ${msg}`);
  });

  pythonProcess.stderr.on("data", (data) => {
    const msg = data.toString();
    pythonError += msg;
    console.error(`[PYTHON STDERR]: ${msg}`);
  });

  pythonProcess.on("close", (code) => {
    console.log(`📦 Python process exited with code: ${code}`);

    if (code === 0 && fs.existsSync(outputPath)) {
      console.log("✅ Python script finished successfully!");
      res.json({
        success: true,
        message: "Video generated successfully",
        output: outputPath,
      });
    } else {
      console.error("❌ Python script failed!");
      res.status(500).json({
        success: false,
        error: "Python script failed or output not found",
        code,
        stdout: pythonOutput,
        stderr: pythonError,
      });
    }
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
