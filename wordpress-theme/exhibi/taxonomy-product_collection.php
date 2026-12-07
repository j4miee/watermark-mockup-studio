<?php
/**
 * Curated collection landing page.
 *
 * @package Exhibi
 */
get_header();
$term = get_queried_object();
$image_id = absint( get_term_meta( $term->term_id, 'exhibi_collection_image', true ) );
?>
<section class="collection-hero">
	<div class="collection-hero-copy"><p class="eyebrow"><?php esc_html_e( 'Exhibi collection', 'exhibi' ); ?> / <?php echo esc_html( strtoupper( $term->slug ) ); ?></p><h1><?php echo esc_html( $term->name ); ?><span>.</span></h1><?php if ( $term->description ) : ?><div class="collection-description"><?php echo wp_kses_post( wpautop( $term->description ) ); ?></div><?php endif; ?><p class="collection-count"><?php echo esc_html( $term->count ); ?> <?php esc_html_e( 'individual mockups', 'exhibi' ); ?></p></div>
	<?php if ( $image_id ) : ?><div class="collection-hero-image"><?php echo wp_get_attachment_image( $image_id, 'full', false, array( 'loading' => 'eager' ) ); ?></div><?php endif; ?>
</section>
<section class="section collection-products-section"><div class="section-heading"><div><p class="eyebrow"><?php esc_html_e( 'Available individually', 'exhibi' ); ?></p><h2><?php esc_html_e( 'Shop this collection.', 'exhibi' ); ?></h2></div><a class="text-link" href="<?php echo esc_url( get_post_type_archive_link( 'product' ) ); ?>"><?php esc_html_e( 'All mockups', 'exhibi' ); ?> ↗</a></div>
<?php if ( have_posts() ) : ?><ul class="products exhibi-products"><?php while ( have_posts() ) : the_post(); wc_get_template_part( 'content', 'product' ); endwhile; ?></ul><?php else : ?><div class="empty-state"><?php esc_html_e( 'No mockups have been added to this collection yet.', 'exhibi' ); ?></div><?php endif; ?>
<?php the_posts_pagination(); ?></section>
<?php get_footer(); ?>
