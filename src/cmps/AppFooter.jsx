export function AppFooter() {
	console.log('VITE_LOCAL:', import.meta.env.VITE_LOCAL)
	return (
		<footer className="app-footer full-main">
			<p>&copy; 2026 Staybnb</p>
		</footer>
	)
}
