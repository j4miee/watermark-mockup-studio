<?php
/**
 * Editorial homepage.
 *
 * @package Exhibi
 */
get_header();
$collections = get_terms( array( 'taxonomy' => 'product_collection', 'hide_empty' => true, 'number' => 6 ) );
$products_query = new WP_Query( array( 'post_type' => 'product', 'post_status' => 'publish', 'posts_per_page' => 6, 'orderby' => 'date', 'order' => 'DESC' ) );
?>
<section class="hero">
	<div class="hero-grain" aria-hidden="true"></div>
	<p class="eyebrow"><?php echo esc_html( get_theme_mod( 'exhibi_eyebrow', 'Art-directed PSD mockups · For designers' ) ); ?></p>
	<h1><?php echo wp_kses_post( nl2br( esc_html( get_theme_mod( 'exhibi_heading', 'Mockups with a point of view.' ) ) ) ); ?></h1>
	<div class="hero-bottom"><p><?php echo esc_html( get_theme_mod( 'exhibi_intro', 'Distinctive scenes. Considered light. Layered PSDs made for designers and creative studios.' ) ); ?></p><a class="pill-link" href="<?php echo esc_url( get_post_type_archive_link( 'product' ) ); ?>"><?php esc_html_e( 'Explore the catalogue', 'exhibi' ); ?> <span>↗</span></a></div>
	<span class="scroll-note"><?php esc_html_e( 'Scroll to explore ↓', 'exhibi' ); ?></span>
</section>

<section class="section collection-section" id="collections">
	<div class="section-heading"><div><p class="eyebrow">01 / <?php esc_html_e( 'Curated worlds', 'exhibi' ); ?></p><h2><?php esc_html_e( 'Explore the collections.', 'exhibi' ); ?></h2></div><p><?php esc_html_e( 'A considered edit of scenes, grouped by mood, material and the worlds they belong to.', 'exhibi' ); ?></p></div>
	<?php if ( ! is_wp_error( $collections ) && $collections ) : ?>
		<div class="collection-grid">
			<?php foreach ( $collections as $index => $collection ) :
				$image_id = absint( get_term_meta( $collection->term_id, 'exhibi_collection_image', true ) );
				$image = $image_id ? wp_get_attachment_image( $image_id, 'large', false, array( 'class' => 'collection-image', 'loading' => 'lazy' ) ) : '';
			?>
				<a class="collection-card" href="<?php echo esc_url( get_term_link( $collection ) ); ?>">
					<div class="collection-visual"><?php echo $image ? $image : '<span class="collection-placeholder">EXHIBI / ' . esc_html( sprintf( '%02d', $index + 1 ) ) . '</span>'; ?><span class="collection-index"><?php echo esc_html( sprintf( '%02d', $index + 1 ) ); ?></span><span class="collection-arrow">↗</span></div>
					<div class="collection-meta"><div><h3><?php echo esc_html( $collection->name ); ?></h3><p><?php echo esc_html( wp_trim_words( $collection->description, 12 ) ); ?></p></div><span><?php echo esc_html( $collection->count ); ?> <?php esc_html_e( 'scenes', 'exhibi' ); ?></span></div>
				</a>
			<?php endforeach; ?>
		</div>
	<?php else : ?>
		<div class="empty-state"><?php esc_html_e( 'Your collections will appear here. Add them under Products → Collections in WordPress.', 'exhibi' ); ?></div>
	<?php endif; ?>
</section>

<section class="section latest-section" id="latest">
	<div class="section-heading"><div><p class="eyebrow">02 / <?php esc_html_e( 'The full edit', 'exhibi' ); ?></p><h2><?php esc_html_e( 'The mockup library.', 'exhibi' ); ?></h2></div><a class="text-link" href="<?php echo esc_url( get_post_type_archive_link( 'product' ) ); ?>"><?php esc_html_e( 'View all mockups', 'exhibi' ); ?> ↗</a></div>
	<?php if ( $products_query->have_posts() ) : ?>
		<ul class="products exhibi-products">
			<?php while ( $products_query->have_posts() ) : $products_query->the_post(); if ( function_exists( 'wc_get_template_part' ) ) { wc_get_template_part( 'content', 'product' ); } else { echo '<li>'; the_title( '<h3>', '</h3>' ); the_post_thumbnail( 'large' ); echo '</li>'; } endwhile; ?>
		</ul>
	<?php else : ?>
		<div class="empty-state"><?php esc_html_e( 'Add your first mockup under Products to populate the catalogue.', 'exhibi' ); ?></div>
	<?php endif; wp_reset_postdata(); ?>
</section>

<section class="about-section" id="about"><p class="eyebrow">03 / <?php esc_html_e( 'The studio', 'exhibi' ); ?></p><p class="about-copy"><span class="serif"><?php bloginfo( 'name' ); ?></span> <?php echo esc_html( get_theme_mod( 'exhibi_about', 'is a mockup studio for designers who care how their work is seen. Every scene is built around considered composition, tactile surfaces and deliberate light.' ) ); ?></p></section>
<?php get_footer(); ?>
