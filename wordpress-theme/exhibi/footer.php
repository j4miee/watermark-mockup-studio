<?php
/**
 * Footer template.
 *
 * @package Exhibi
 */
if ( ! defined( 'ABSPATH' ) ) exit;
?>
</main>
<footer class="site-footer">
	<div class="footer-top">
		<div><p class="eyebrow"><?php esc_html_e( 'Independent mockup studio', 'exhibi' ); ?></p><p class="footer-description"><?php echo esc_html( get_theme_mod( 'exhibi_intro', 'Art-directed mockups for independent creatives.' ) ); ?></p></div>
		<nav aria-label="<?php esc_attr_e( 'Footer navigation', 'exhibi' ); ?>"><?php wp_nav_menu( array( 'theme_location' => 'footer', 'container' => false, 'menu_class' => 'footer-menu', 'fallback_cb' => false ) ); ?></nav>
	</div>
	<a class="footer-wordmark" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php bloginfo( 'name' ); ?><span>.</span></a>
	<div class="footer-bottom"><span><?php echo esc_html( '© ' . gmdate( 'Y' ) . ' ' . get_bloginfo( 'name' ) ); ?></span><span><?php esc_html_e( 'Made for considered creative work.', 'exhibi' ); ?></span></div>
</footer>
<?php wp_footer(); ?>
</body>
</html>
