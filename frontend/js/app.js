// Main App — Navigation & Init
(function () {
  const navButtons = document.querySelectorAll('.nav-btn');
  const pages = document.querySelectorAll('.page');

  function navigateTo(pageName) {
    navButtons.forEach(b => b.classList.remove('active'));
    pages.forEach(p => p.classList.remove('active'));

    const btn = document.querySelector(`.nav-btn[data-page="${pageName}"]`);
    const page = document.getElementById(`page-${pageName}`);

    if (btn) btn.classList.add('active');
    if (page) page.classList.add('active');

    // Trigger page load
    switch (pageName) {
      case 'dashboard': loadDashboard(); break;
      case 'registry': loadRegistry(); break;
      case 'risks': loadRisks(); break;
    }
  }

  // Navigate to detail page (called from registry)
  window.navigateToDetail = function (slug) {
    pages.forEach(p => p.classList.remove('active'));
    navButtons.forEach(b => b.classList.remove('active'));
    document.getElementById('page-detail').classList.add('active');
    loadTechDetail(slug);
  };

  // Back to registry from detail
  window.navigateBack = function () {
    navigateTo('registry');
  };

  navButtons.forEach(btn => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.page));
  });

  // Init — load dashboard
  navigateTo('dashboard');
})();
