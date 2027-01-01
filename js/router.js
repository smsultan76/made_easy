/* =========================================================
   ROUTER MODULE (hash-based URL routing)
   ========================================================= */

window.Router = {

    _outlet: null,
    _currentPath: null,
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
        return window.location.hash.replace(/^#/, '') || '/';
    },

    render() {
        const path = this.getPath();
        const route = CONFIG.ROUTES[path] || CONFIG.ROUTES['/'];
        const viewFn = this.views[path] || this.views['/'];

        this._currentPath = path;

        document.getElementById('nav-title').textContent = route.title;
        document.getElementById('btn-back').style.display =
            (path === '/') ? 'none' : 'inline-flex';
        document.getElementById('nav-history-link').style.display =
            (path === '/history') ? 'none' : 'inline-flex';

        if (viewFn) {
            this._outlet.innerHTML = viewFn();
            if (typeof window.onRouteRendered === 'function') {
                window.onRouteRendered(path);
            }
        }
    }
};