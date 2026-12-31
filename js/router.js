/* =========================================================
   ROUTER MODULE  (URL-based: hash routing)
   Maps location.hash -> views & nav state.
   ========================================================= */

window.Router = {

    _outlet: null,
    _currentPath: null,

    /* View renderers registry — each returns HTML string */
    views: {},

    init() {
        this._outlet = document.getElementById('app-outlet');
        window.addEventListener('hashchange', () => this.render());
        this.render();
    },

    register(path, renderFn) {
        this.views[path] = renderFn;
    },

    navigate(path) {
        window.location.hash = '#' + path;
    },

    getPath() {
        const hash = window.location.hash.replace(/^#/, '') || '/';
        return hash;
    },

    render() {
        const path = this.getPath();
        const route = CONFIG.ROUTES[path] || CONFIG.ROUTES['/'];
        const viewFn = this.views[path] || this.views['/'];

        this._currentPath = path;

        // Update nav
        document.getElementById('nav-title').textContent = route.title;
        const backBtn = document.getElementById('btn-back');
        backBtn.style.display = (path === '/') ? 'none' : 'inline-flex';
        document.getElementById('nav-history-link').style.display = (path === '/history') ? 'none' : 'inline-flex';

        // Render outlet
        if (viewFn) {
            this._outlet.innerHTML = viewFn();
            // Let the view module hook after DOM insertion
            if (typeof window.onRouteRendered === 'function') {
                window.onRouteRendered(path);
            }
        }
    }
};