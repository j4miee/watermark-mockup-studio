<?php
/**
 * Individual mockup product.
 *
 * @package Exhibi
 */
get_header(); ?>
<section class="single-product-wrap">
	<?php while ( have_posts() ) : the_post(); wc_get_template_part( 'content', 'single-product' ); endwhile; ?>
</section>
<?php get_footer(); ?>
