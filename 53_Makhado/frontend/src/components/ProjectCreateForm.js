import React, { useState } from "react";
import { projectAPI } from "../api/api";
import Button from "./Button";
import InputField from "./InputField";
import { useToast } from "../contexts/ToastContext";

export default function ProjectCreateForm({ onProjectCreated, onCancel }) {
  const { showSuccess, showError, showWarning } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    type: "Web Development",
    tags: "",
    version: "1.0.0",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [filePreviews, setFilePreviews] = useState([]);

  const projectTypes = [
    "Web Development",
    "Mobile Development",
    "Backend",
    "Data Science",
    "Game Development",
    "Desktop Application",
    "Other",
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showError("Image size must be less than 5MB");
        return;
      }
      setSelectedImage(file);

      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFilesChange = (e) => {
    const files = Array.from(e.target.files);

    // Validate file sizes
    const oversizedFiles = files.filter((file) => file.size > 10 * 1024 * 1024);
    if (oversizedFiles.length > 0) {
      showError(
        `The following files exceed 10MB limit: ${oversizedFiles
          .map((f) => f.name)
          .join(", ")}`
      );
      return;
    }

    setSelectedFiles(files);

    // Generate previews for supported file types
    const previews = files.map((file) => ({
      name: file.name,
      size: file.size,
      type: file.type,
      isText:
        file.type.startsWith("text/") ||
        file.name.endsWith(".js") ||
        file.name.endsWith(".json") ||
        file.name.endsWith(".md"),
      isImage: file.type.startsWith("image/"),
    }));

    setFilePreviews(previews);
  };

  const removeFile = (index) => {
    const newFiles = selectedFiles.filter((_, i) => i !== index);
    const newPreviews = filePreviews.filter((_, i) => i !== index);
    setSelectedFiles(newFiles);
    setFilePreviews(newPreviews);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.description.trim()) {
      showWarning("Please fill in all required fields");
      return;
    }

    setIsLoading(true);

    try {
      const projectData = {
        ...formData,
        tags: formData.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter((tag) => tag),
      };

      if (selectedImage) {
        const reader = new FileReader();
        reader.onloadend = async () => {
          projectData.project_image = reader.result;
          await createProjectAndFiles(projectData);
        };
        reader.readAsDataURL(selectedImage);
        return;
      }

      await createProjectAndFiles(projectData);
    } catch (error) {
      console.error("Error creating project:", error);
      showError(error.message || "Failed to create project");
    } finally {
      setIsLoading(false);
    }
  };

  const createProjectAndFiles = async (projectData) => {
    try {
      const project = await projectAPI.createProject(projectData);

      if (selectedFiles.length > 0) {
        const fileUploadPromises = selectedFiles.map(async (file) => {
          const formData = new FormData();
          formData.append("file", file);

          const response = await fetch(
            `http://localhost:3000/api/projects/${project._id}/files/upload`,
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${localStorage.getItem("sessionToken")}`,
              },
              body: formData,
            }
          );

          if (!response.ok) {
            throw new Error(`Failed to upload ${file.name}`);
          }

          return response.json();
        });

        await Promise.all(fileUploadPromises);
      }

      onProjectCreated(project);
    } catch (error) {
      throw error;
    }
  };

  return (
    <div className="container">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <div
            className="p-4"
            style={{
              border: "2px solid #000",
              borderRadius: "60px",
              backgroundColor: "white",
            }}
          >
            <h3
              style={{
                fontFamily: "SudoFont",
                textAlign: "center",
                marginBottom: "30px",
              }}
            >
              Create New Project
            </h3>

            <form onSubmit={handleSubmit}>
              <InputField
                id="name"
                name="name"
                label="Project Name *"
                placeholder="Enter project name"
                value={formData.name}
                onChange={handleInputChange}
                required
              />

              <div className="mb-3">
                <label
                  className="form-label"
                  style={{ fontFamily: "SudoFont" }}
                >
                  Project Image
                </label>
                <div className="d-flex align-items-center gap-3">
                  <div>
                    <img
                      src={
                        imagePreview || "/assets/images/imagePlaceholder.jpg"
                      }
                      alt="Project preview"
                      style={{
                        width: "80px",
                        height: "80px",
                        objectFit: "cover",
                        borderRadius: "12px",
                        border: "2px solid #000",
                      }}
                    />
                  </div>
                  <div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      style={{
                        fontFamily: "SudoFont",
                        border: "2px solid #000",
                        borderRadius: "8px",
                        padding: "8px",
                      }}
                    />
                    <small
                      style={{
                        display: "block",
                        marginTop: "4px",
                        opacity: 0.7,
                      }}
                    >
                      Max size: 5MB
                    </small>
                  </div>
                </div>
              </div>

              <div className="mb-3">
                <label
                  htmlFor="description"
                  className="form-label"
                  style={{ fontFamily: "SudoFont" }}
                >
                  Description *
                </label>
                <textarea
                  id="description"
                  name="description"
                  className="form-control"
                  rows="3"
                  placeholder="Enter project description"
                  value={formData.description}
                  onChange={handleInputChange}
                  style={{
                    fontFamily: "SudoFont",
                    borderRadius: "20px",
                    border: "3px solid #000",
                    width: "80%",
                    margin: "0 auto",
                    display: "block",
                  }}
                  required
                />
              </div>

              <div className="mb-3">
                <label
                  htmlFor="type"
                  className="form-label"
                  style={{ fontFamily: "SudoFont" }}
                >
                  Project Type
                </label>
                <select
                  id="type"
                  name="type"
                  className="form-control"
                  value={formData.type}
                  onChange={handleInputChange}
                  style={{
                    fontFamily: "SudoFont",
                    borderRadius: "60px",
                    border: "3px solid #000",
                    width: "80%",
                    margin: "0 auto",
                    display: "block",
                  }}
                >
                  {projectTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <InputField
                id="tags"
                name="tags"
                label="Tags (comma separated)"
                placeholder="e.g. React, JavaScript, CSS"
                value={formData.tags}
                onChange={handleInputChange}
              />

              <InputField
                id="version"
                name="version"
                label="Version"
                placeholder="1.0.0"
                value={formData.version}
                onChange={handleInputChange}
              />

              <div className="mb-3">
                <label
                  className="form-label"
                  style={{ fontFamily: "SudoFont" }}
                >
                  Project Files (Optional)
                </label>
                <div>
                  <input
                    type="file"
                    multiple
                    onChange={handleFilesChange}
                    style={{
                      fontFamily: "SudoFont",
                      border: "2px solid #000",
                      borderRadius: "8px",
                      padding: "8px",
                      width: "100%",
                    }}
                  />
                  <small
                    style={{
                      display: "block",
                      marginTop: "4px",
                      opacity: 0.7,
                    }}
                  >
                    Max size per file: 10MB. You can select multiple files at
                    once.
                  </small>
                </div>

                {filePreviews.length > 0 && (
                  <div className="mt-3">
                    <h6
                      style={{ fontFamily: "SudoFont", marginBottom: "10px" }}
                    >
                      Selected Files ({filePreviews.length}):
                    </h6>
                    <div style={{ maxHeight: "200px", overflowY: "auto" }}>
                      {filePreviews.map((file, index) => (
                        <div
                          key={index}
                          className="d-flex align-items-center justify-content-between p-2 mb-2"
                          style={{
                            border: "1px solid #ddd",
                            borderRadius: "8px",
                            backgroundColor: "#f8f9fa",
                          }}
                        >
                          <div className="d-flex align-items-center">
                            <div
                              style={{
                                width: "32px",
                                height: "32px",
                                borderRadius: "4px",
                                backgroundColor: file.isImage
                                  ? "#e3f2fd"
                                  : file.isText
                                  ? "#f3e5f5"
                                  : "#fff3e0",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                marginRight: "10px",
                                fontSize: "12px",
                                fontWeight: "bold",
                                color: file.isImage
                                  ? "#1976d2"
                                  : file.isText
                                  ? "#7b1fa2"
                                  : "#f57c00",
                              }}
                            >
                              {file.isImage
                                ? "IMG"
                                : file.isText
                                ? "TXT"
                                : file.name.split(".").pop()?.toUpperCase() ||
                                  "FILE"}
                            </div>
                            <div>
                              <div
                                style={{
                                  fontFamily: "SudoFont",
                                  fontSize: "14px",
                                  fontWeight: "500",
                                }}
                              >
                                {file.name}
                              </div>
                              <div
                                style={{
                                  fontSize: "12px",
                                  color: "#666",
                                  fontFamily: "SudoFont",
                                }}
                              >
                                {formatFileSize(file.size)}
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFile(index)}
                            style={{
                              background: "none",
                              border: "none",
                              color: "#dc3545",
                              cursor: "pointer",
                              fontSize: "16px",
                              padding: "4px",
                            }}
                            title="Remove file"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="row justify-content-center mt-4">
                <div className="col-auto">
                  <Button
                    label={
                      isLoading
                        ? selectedFiles.length > 0
                          ? `Creating & Uploading ${selectedFiles.length} file${
                              selectedFiles.length > 1 ? "s" : ""
                            }...`
                          : "Creating..."
                        : "Create Project"
                    }
                    type="submit"
                    disabled={isLoading}
                  />
                </div>
                <div className="col-auto">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={onCancel}
                    disabled={isLoading}
                    style={{
                      fontFamily: "SudoFont",
                      borderRadius: "60px",
                      border: "2px solid #666",
                      padding: "10px 20px",
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
