<?php get_header(); ?>
<section class="section basic-content"><?php if ( have_posts() ) : while ( have_posts() ) : the_post(); ?><article <?php post_class(); ?>><p class="eyebrow"><?php echo esc_html( get_the_date() ); ?></p><h1><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h1><div class="entry-content"><?php the_excerpt(); ?></div></article><?php endwhile; the_posts_pagination(); else : ?><p><?php esc_html_e( 'Nothing found.', 'exhibi' ); ?></p><?php endif; ?></section>
<?php get_footer(); ?>
