<?php
/**
 * Header template.
 *
 * @package Exhibi
 */
if ( ! defined( 'ABSPATH' ) ) exit;
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<header class="site-header">
	<div class="header-inner">
		<a class="wordmark" href="<?php echo esc_url( home_url( '/' ) ); ?>" aria-label="<?php echo esc_attr( get_bloginfo( 'name' ) ); ?>">
			<?php if ( has_custom_logo() ) { the_custom_logo(); } else { bloginfo( 'name' ); ?><span>.</span><?php } ?>
		</a>
		<button class="menu-toggle" aria-expanded="false" aria-controls="primary-menu"><?php esc_html_e( 'Menu', 'exhibi' ); ?> <span>+</span></button>
		<nav class="primary-navigation" id="primary-menu" aria-label="<?php esc_attr_e( 'Primary navigation', 'exhibi' ); ?>">
			<?php
			wp_nav_menu( array(
				'theme_location' => 'primary',
				'container' => false,
				'menu_class' => 'menu-list',
				'fallback_cb' => 'exhibi_fallback_menu',
			) );
			?>
		</nav>
		<a class="header-cart" href="<?php echo esc_url( function_exists( 'wc_get_cart_url' ) ? wc_get_cart_url() : '#' ); ?>">
			<?php esc_html_e( 'Bag', 'exhibi' ); ?>
			<?php if ( function_exists( 'WC' ) && WC()->cart ) : ?><span>(<?php echo esc_html( WC()->cart->get_cart_contents_count() ); ?>)</span><?php endif; ?>
		</a>
	</div>
</header>
<main id="content" class="site-main">
<?php
function exhibi_fallback_menu() {
	echo '<ul class="menu-list"><li><a href="' . esc_url( get_post_type_archive_link( 'product' ) ) . '">' . esc_html__( 'All mockups', 'exhibi' ) . '</a></li><li><a href="' . esc_url( home_url( '/#collections' ) ) . '">' . esc_html__( 'Collections', 'exhibi' ) . '</a></li><li><a href="' . esc_url( home_url( '/#about' ) ) . '">' . esc_html__( 'About', 'exhibi' ) . '</a></li></ul>';
}
