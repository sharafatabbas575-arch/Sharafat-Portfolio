
/* ==========================================
   SHARAFAT ABBAS - ADMIN DASHBOARD
   File: dashboard.js
   Supabase Database + Storage
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    // ========================================
    // 1. SUPABASE CONNECTION
    // ========================================

    const SUPABASE_URL =
        "https://qdhowqjuebbftgdbzjdj.supabase.co";

    const SUPABASE_KEY =
        "sb_publishable_6Gqd_7yUkkhmU7VqG9bqcQ_FbJNPpAs";

    const BUCKET = "portfolio-assets";

    if (!window.supabase) {
        alert("Supabase library not loaded. Please refresh the page.");
        return;
    }

    const db = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_KEY
    );

    // ========================================
    // 2. HTML ELEMENTS
    // ========================================

    const form = document.getElementById("uploadForm");

    const titleInput = document.getElementById("title");
    const categoryInput = document.getElementById("category");
    const descriptionInput = document.getElementById("description");
    const fileInput = document.getElementById("projectFile");
    const publishInput = document.getElementById("isPublished");

    const saveBtn = document.getElementById("saveBtn");
    const cancelBtn = document.getElementById("cancelBtn");
    const logoutBtn = document.getElementById("logoutBtn");

    const message = document.getElementById("message");
    const projectsGrid = document.getElementById("projectsGrid");
    const loading = document.getElementById("loading");

    const totalProjects = document.getElementById("totalProjects");
    const publishedProjects = document.getElementById("publishedProjects");
    const unpublishedProjects = document.getElementById("unpublishedProjects");

    const formHeading = document.getElementById("formHeading");

    // ========================================
    // 3. VARIABLES
    // ========================================

    let projects = [];
    let editingId = null;
    let isSaving = false;

    // ========================================
    // 4. MESSAGE FUNCTION
    // ========================================

    function showMessage(text, type = "success") {

        if (!message) return;

        message.textContent = text;

        message.className =
            type === "error"
                ? "error-text"
                : "success-text";
    }

    // ========================================
    // 5. ADMIN AUTHENTICATION
    // ========================================

    async function checkAdmin() {

        try {

            const { data, error } =
                await db.auth.getSession();

            if (error || !data.session) {

                window.location.replace("admin-login.html");
                return false;
            }

            const { data: isAdmin, error: adminError } =
                await db.rpc("is_portfolio_admin");

            if (adminError || isAdmin !== true) {

                await db.auth.signOut();

                alert("Access denied! Admin permission required.");

                window.location.replace("admin-login.html");

                return false;
            }

            return true;

        } catch (error) {

            console.error("Authentication error:", error);

            window.location.replace("admin-login.html");

            return false;
        }
    }

    // ========================================
    // 6. LOAD PROJECTS
    // ========================================

    async function loadProjects() {

        loading.style.display = "block";
        projectsGrid.innerHTML = "";

        try {

            const { data, error } = await db
                .from("projects")
                .select("*")
                .order("created_at", { ascending: false });

            if (error) throw error;

            projects = data || [];

            updateStats();
            renderProjects();

        } catch (error) {

            showMessage(
                "Unable to load projects: " + error.message,
                "error"
            );

        } finally {

            loading.style.display = "none";
        }
    }

    // ========================================
    // 7. UPDATE STATISTICS
    // ========================================

    function updateStats() {

        totalProjects.textContent = projects.length;

        publishedProjects.textContent =
            projects.filter(p => p.is_published === true).length;

        unpublishedProjects.textContent =
            projects.filter(p => p.is_published !== true).length;
    }

    // ========================================
    // 8. DISPLAY PROJECTS
    // ========================================

    function renderProjects() {

        projectsGrid.innerHTML = "";

        if (!projects.length) {

            const empty = document.createElement("p");

            empty.className = "empty";
            empty.textContent = "No projects uploaded yet.";

            projectsGrid.appendChild(empty);

            return;
        }

        projects.forEach(project => {

            const card = document.createElement("article");

            card.className = "project-card";

            // IMAGE PREVIEW

            if (
                project.media_type === "image" &&
                project.file_url
            ) {

                const img = document.createElement("img");

                img.src = project.file_url;
                img.alt = project.title;
                img.loading = "lazy";

                card.appendChild(img);

            } else {

                const preview = document.createElement("div");

                preview.className = "file-preview";

                preview.textContent =
                    project.media_type === "pdf"
                        ? "PDF"
                        : "FILE";

                card.appendChild(preview);
            }

            // PROJECT INFORMATION

            const info = document.createElement("div");

            info.className = "project-info";

            const heading = document.createElement("h3");

            heading.textContent = project.title;

            const category = document.createElement("p");

            category.textContent =
                "Category: " + project.category;

            const description = document.createElement("p");

            description.textContent =
                project.description || "No description";

            // STATUS

            const status = document.createElement("span");

            status.className =
                "status " +
                (project.is_published ? "published" : "unpublished");

            status.textContent =
                project.is_published ? "Published" : "Unpublished";

            // ACTIONS

            const actions = document.createElement("div");

            actions.className = "card-actions";

            // EDIT BUTTON

            const editBtn = document.createElement("button");

            editBtn.className = "secondary";
            editBtn.textContent = "Edit";

            editBtn.addEventListener("click", () => {
                editProject(project.id);
            });

            // PUBLISH BUTTON

            const publishBtn = document.createElement("button");

            publishBtn.className = "secondary";

            publishBtn.textContent =
                project.is_published ? "Unpublish" : "Publish";

            publishBtn.addEventListener("click", () => {
                togglePublish(project);
            });

            // DELETE BUTTON

            const deleteBtn = document.createElement("button");

            deleteBtn.className = "danger";
            deleteBtn.textContent = "Delete";

            deleteBtn.addEventListener("click", () => {
                deleteProject(project);
            });

            actions.append(
                editBtn,
                publishBtn,
                deleteBtn
            );

            info.append(
                heading,
                category,
                description,
                status,
                actions
            );

            card.appendChild(info);

            projectsGrid.appendChild(card);
        });
    }

    // ========================================
    // 9. UPLOAD IMAGE OR PDF
    // ========================================

    async function uploadFile(file) {

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif",
            "application/pdf"
        ];

        if (!allowedTypes.includes(file.type)) {

            throw new Error(
                "Only JPG, PNG, WEBP, GIF and PDF files are allowed."
            );
        }

        const maxSize = 10 * 1024 * 1024;

        if (file.size > maxSize) {

            throw new Error(
                "Maximum file size is 10 MB."
            );
        }

        const safeName = file.name.replace(
            /[^a-zA-Z0-9._-]/g,
            "_"
        );

        const filePath =
            "projects/" +
            crypto.randomUUID() +
            "-" +
            safeName;

        const { error } = await db.storage
            .from(BUCKET)
            .upload(filePath, file, {
                upsert: false,
                contentType: file.type
            });

        if (error) throw error;

        const { data } = db.storage
            .from(BUCKET)
            .getPublicUrl(filePath);

        return {
            url: data.publicUrl,
            path: filePath,
            type:
                file.type === "application/pdf"
                    ? "pdf"
                    : "image"
        };
    }

    // ========================================
    // 10. UPLOAD / UPDATE PROJECT
    // ========================================

    form.addEventListener("submit", async event => {

        event.preventDefault();

        if (isSaving) return;

        isSaving = true;

        saveBtn.disabled = true;
        saveBtn.textContent = "Uploading...";

        showMessage("");

        let newUploadedPath = null;

        try {

            const title = titleInput.value.trim();

            const category = categoryInput.value;

            const description =
                descriptionInput.value.trim();

            const isPublished = publishInput.checked;

            const file = fileInput.files[0];

            if (!title || !category) {

                throw new Error(
                    "Please enter project title and category."
                );
            }

            if (!editingId && !file) {

                throw new Error(
                    "Please select an image or PDF."
                );
            }

            const payload = {
                title: title,
                category: category,
                description: description,
                is_published: isPublished
            };

            const previousProject = editingId
                ? projects.find(
                    p => String(p.id) === String(editingId)
                )
                : null;

            // UPLOAD NEW FILE

            if (file) {

                showMessage("Uploading file to Supabase...");

                const uploaded = await uploadFile(file);

                newUploadedPath = uploaded.path;

                payload.file_url = uploaded.url;
                payload.storage_path = uploaded.path;
                payload.media_type = uploaded.type;
            }

            // SAVE DATABASE

            let result;

            if (editingId) {

                result = await db
                    .from("projects")
                    .update(payload)
                    .eq("id", editingId)
                    .select();

            } else {

                result = await db
                    .from("projects")
                    .insert(payload)
                    .select();
            }

            if (result.error) throw result.error;

            // DELETE OLD FILE AFTER SUCCESSFUL UPDATE

            if (
                editingId &&
                file &&
                previousProject &&
                previousProject.storage_path
            ) {

                const { error: cleanupError } = await db.storage
                    .from(BUCKET)
                    .remove([previousProject.storage_path]);

                if (cleanupError) {

                    console.warn(
                        "Old file cleanup failed:",
                        cleanupError.message
                    );
                }
            }

            showMessage(
                editingId
                    ? "Project updated successfully!"
                    : "Project uploaded successfully!"
            );

            resetForm();

            await loadProjects();

        } catch (error) {

            // CLEAN UP NEW FILE IF DATABASE SAVE FAILED

            if (newUploadedPath) {

                const { error: cleanupError } = await db.storage
                    .from(BUCKET)
                    .remove([newUploadedPath]);

                if (cleanupError) {
                    console.warn("Upload cleanup failed:", cleanupError.message);
                }
            }

            showMessage(
                error.message || "Something went wrong.",
                "error"
            );

        } finally {

            isSaving = false;

            saveBtn.disabled = false;

            saveBtn.textContent =
                editingId
                    ? "Update Project"
                    : "Upload Project";
        }
    });

    // ========================================
    // 11. EDIT PROJECT
    // ========================================

    function editProject(id) {

        const project = projects.find(
            p => String(p.id) === String(id)
        );

        if (!project) return;

        editingId = id;

        titleInput.value = project.title;

        categoryInput.value = project.category;

        descriptionInput.value =
            project.description || "";

        publishInput.checked =
            project.is_published;

        fileInput.value = "";
        fileInput.required = false;

        formHeading.textContent = "Edit Project";

        saveBtn.textContent = "Update Project";

        cancelBtn.style.display = "inline-block";

        showMessage(
            "Editing project: " + project.title
        );

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    // ========================================
    // 12. RESET FORM
    // ========================================

    function resetForm() {

        editingId = null;

        form.reset();

        fileInput.required = false;

        publishInput.checked = true;

        formHeading.textContent = "Upload New Project";

        saveBtn.textContent = "Upload Project";

        cancelBtn.style.display = "none";
    }

    cancelBtn.addEventListener("click", () => {

        if (isSaving) return;

        resetForm();

        showMessage("Edit cancelled.");
    });

    // ========================================
    // 13. PUBLISH / UNPUBLISH
    // ========================================

    async function togglePublish(project) {

        try {

            const { error } = await db
                .from("projects")
                .update({
                    is_published: !project.is_published
                })
                .eq("id", project.id);

            if (error) throw error;

            showMessage(
                "Project publishing status updated."
            );

            await loadProjects();

        } catch (error) {

            showMessage(
                "Update failed: " + error.message,
                "error"
            );
        }
    }

    // ========================================
    // 14. DELETE PROJECT
    // ========================================

    async function deleteProject(project) {

        const confirmed = confirm(
            "Are you sure you want to delete " +
            project.title + "?"
        );

        if (!confirmed) return;

        try {

            // DELETE DATABASE RECORD FIRST

            const { error } = await db
                .from("projects")
                .delete()
                .eq("id", project.id);

            if (error) throw error;

            // DELETE STORAGE FILE

            if (project.storage_path) {

                const { error: storageError } = await db.storage
                    .from(BUCKET)
                    .remove([project.storage_path]);

                if (storageError) {

                    console.warn(
                        "Storage cleanup failed:",
                        storageError.message
                    );
                }
            }

            showMessage("Project deleted successfully.");

            await loadProjects();

        } catch (error) {

            showMessage(
                "Delete failed: " + error.message,
                "error"
            );
        }
    }

    // ========================================
    // 15. LOGOUT
    // ========================================

    logoutBtn.addEventListener("click", async () => {

        const confirmed = confirm(
            "Are you sure you want to logout?"
        );

        if (!confirmed) return;

        const { error } = await db.auth.signOut();

        if (error) {

            alert("Logout failed: " + error.message);
            return;
        }

        window.location.replace("admin-login.html");
    });

    // ========================================
    // 16. START DASHBOARD
    // ========================================

    async function startDashboard() {

        if (
            !form ||
            !projectsGrid ||
            !saveBtn ||
            !logoutBtn
        ) {

            console.error(
                "Dashboard HTML elements are missing."
            );

            return;
        }

        const allowed = await checkAdmin();

        if (!allowed) return;

        await loadProjects();

        console.log(
            "Sharafat Abbas Admin Dashboard Loaded Successfully!"
        );
    }

    startDashboard();

});
