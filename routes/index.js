import express from "express";

const router = express.Router();

// Home page
router.get("/", (req, res) => {
  res.render("home", { title: "Home Page" });
});

router.get("/about", (req, res) => {
  res.render("about", { title: "About Me" });
});

router.get("/work-history", async (req, res) => {
  try {
    // Construct absolute URL for the internal endpoint
    const response = await fetch(`${req.protocol}://${req.get("host")}/api/work-history`);

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const workhistory = await response.json();
    const data = {
      title: "Work History",
      workhistory: workhistory
    };

    res.render("work_history", data);
  } catch (error) {
    console.error("Error fetching internal API:", error);
    res.status(500).send("Internal Server Error");
  }
});

router.get("/experience", (req, res) => {
  res.render("experience", { title: "Experience" });
});

// -- projects
router.get("/projects", async (req, res) => {
  try {
    // Construct absolute URL for the internal endpoint
    const response = await fetch(`${req.protocol}://${req.get("host")}/api/projects`);

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const projects = await response.json();
    const data = {
      title: "Projects",
      projects: projects
    };

    res.render("projects", data);
  } catch (error) {
    console.error("Error fetching internal API:", error);
    res.status(500).send("Internal Server Error");
  }
});

router.get("/projects/TIBI", (req, res) => {
  res.render("projects/TIBI", { title: "TIBI" });
});

router.get("/projects/bed-and-biscuits", (req, res) => {
  res.render("projects/bed_and_biscuits", { title: "Bed and Biscuits" });
});

router.get("/projects/portfolio", (req, res) => {
  res.render("projects/portfolio", { title: "Katie Wiessfelt" });
});

export default router;
