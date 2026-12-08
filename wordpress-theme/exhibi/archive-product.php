<?php
/**
 * Main mockup catalogue.
 *
 * @package Exhibi
 */
get_header(); ?>
<section class="archive-intro"><p class="eyebrow"><?php esc_html_e( 'The full edit', 'exhibi' ); ?> / <?php esc_html_e( 'Exhibi catalogue', 'exhibi' ); ?></p><h1><?php woocommerce_page_title(); ?><span>.</span></h1><p><?php esc_html_e( 'Distinctive scenes for identities, packaging, print and the independent businesses behind them.', 'exhibi' ); ?></p></section>
<section class="section archive-products"><?php if ( woocommerce_product_loop() ) : do_action( 'woocommerce_before_shop_loop' ); woocommerce_product_loop_start(); if ( wc_get_loop_prop( 'total' ) ) { while ( have_posts() ) { the_post(); do_action( 'woocommerce_shop_loop' ); wc_get_template_part( 'content', 'product' ); } } woocommerce_product_loop_end(); do_action( 'woocommerce_after_shop_loop' ); else : do_action( 'woocommerce_no_products_found' ); endif; ?></section>
<?php get_footer(); ?>
