class Header extends HTMLElement {
  connectedCallback() {
    // Render the header initially (without user info)
    this.renderHeader();

    // Load user info from session if available
    this.loadUserFromSession();
  }

  renderHeader(user = null) {
    let userHtml = '';

    if (user) {
      // Generate initials from first and last name
      const initials = `${user.Firstname?.[0] ?? ''}${user.Lastname?.[0] ?? ''}`.toUpperCase();
      userHtml = `
        <div class="user-info">
          <div class="avatar">${initials}</div>
           <span>${user.Firstname} ${user.Lastname}</span>
        </div>
      `;
    } else {
      userHtml = `<a id="loginBtn" class="btn-getstarted" href="login.html">Login</a>`;
    }

    this.innerHTML = `
      <header id="header" class="header d-flex align-items-center sticky-top">
        <div class="container-fluid container-xl position-relative d-flex align-items-center">

          <a href="index.html" class="logo d-flex align-items-center me-auto">
            <h1 class="sitename">Gurudev</h1>
          </a>

          <nav id="navmenu" class="navmenu">
            <ul>
              <li><a href="index.html">Home</a></li>
              <li><a href="about.html">About</a></li>
              <li><a href="courses.html">Courses</a></li>
            </ul>
          </nav>

          <div id="userSection">${userHtml}</div>

        </div>
      </header>
    `;

    // Highlight the current page link
    const links = this.querySelectorAll('nav.navmenu a[href]');
    const current = window.location.pathname.split('/').pop();
    links.forEach(link => {
      const linkFile = link.getAttribute('href');
      if (linkFile === current || (linkFile === 'index.html' && (current === '' || current === 'index.html'))) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }

  async loadUserFromSession() {
    const sessionStr = localStorage.getItem("studentSession");
    if (!sessionStr) return;

    const sessionData = JSON.parse(sessionStr);

    // Check if user data is already stored
    let userData = localStorage.getItem("studentData");
    userData = JSON.parse(userData);
    console.log('userData ',userData);
    if (userData) {
      // Already have user data, render header once and return
      this.renderHeader(userData);
      return;
    }

    // Otherwise, fetch from API
    const API_GET_USER = "https://jagrutigurukul.org/GurudevAPIs/getUserInfoSessionBased.php";

    try {
      const res = await fetch(API_GET_USER, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: sessionData.session_id })
      });

      const data = await res.json();

      if (data.success) {
        localStorage.setItem("studentData", JSON.stringify(data.user));
        this.renderHeader(data.user);
      } else {
        console.log("Session invalid or expired", data.error);
        localStorage.removeItem("studentSession");
        localStorage.removeItem("studentData");
        this.renderHeader(null);
      }
    } catch (err) {
      console.error("Failed to fetch user:", err);
      this.renderHeader(null);
    }
  }
}

customElements.define('header-component', Header);
