<?php
/**
 * Exhibi theme setup and WooCommerce integration.
 *
 * @package Exhibi
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'EXHIBI_VERSION', '1.0.0' );

function exhibi_setup() {
	load_theme_textdomain( 'exhibi', get_template_directory() . '/languages' );
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'custom-logo', array( 'height' => 100, 'width' => 320, 'flex-height' => true, 'flex-width' => true ) );
	add_theme_support( 'html5', array( 'search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script' ) );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'woocommerce', array(
		'thumbnail_image_width' => 720,
		'single_image_width'    => 1400,
		'product_grid'          => array( 'default_rows' => 3, 'min_rows' => 1, 'max_rows' => 8, 'default_columns' => 3, 'min_columns' => 2, 'max_columns' => 4 ),
	) );
	register_nav_menus( array( 'primary' => __( 'Primary navigation', 'exhibi' ), 'footer' => __( 'Footer navigation', 'exhibi' ) ) );
}
add_action( 'after_setup_theme', 'exhibi_setup' );

function exhibi_assets() {
	wp_enqueue_style( 'exhibi-fonts', 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:ital,wght@1,500&display=swap', array(), null );
	wp_enqueue_style( 'exhibi-style', get_stylesheet_uri(), array(), EXHIBI_VERSION );
	wp_enqueue_style( 'exhibi-main', get_template_directory_uri() . '/assets/css/main.css', array( 'exhibi-style' ), EXHIBI_VERSION );
	wp_enqueue_script( 'exhibi-navigation', get_template_directory_uri() . '/assets/js/navigation.js', array(), EXHIBI_VERSION, true );
}
add_action( 'wp_enqueue_scripts', 'exhibi_assets' );

/** Register the collection taxonomy only after WooCommerce has registered products. */
function exhibi_register_collection_taxonomy() {
	if ( ! post_type_exists( 'product' ) ) {
		return;
	}

	if ( taxonomy_exists( 'product_collection' ) ) {
		return;
	}

	register_taxonomy( 'product_collection', array( 'product' ), array(
		'labels' => array(
			'name' => __( 'Collections', 'exhibi' ),
			'singular_name' => __( 'Collection', 'exhibi' ),
			'search_items' => __( 'Search collections', 'exhibi' ),
			'all_items' => __( 'All collections', 'exhibi' ),
			'edit_item' => __( 'Edit collection', 'exhibi' ),
			'add_new_item' => __( 'Add new collection', 'exhibi' ),
			'menu_name' => __( 'Collections', 'exhibi' ),
		),
		'public' => true,
		'hierarchical' => true,
		'show_ui' => true,
		'show_admin_column' => true,
		'show_in_rest' => true,
		'rewrite' => array( 'slug' => 'collection' ),
	) );
}
add_action( 'init', 'exhibi_register_collection_taxonomy', 20 );

/** Collection cover image, managed from the collection edit screen. */
function exhibi_collection_add_fields() { ?>
	<div class="form-field">
		<label for="exhibi_collection_image"><?php esc_html_e( 'Collection cover image', 'exhibi' ); ?></label>
		<input type="hidden" id="exhibi_collection_image" name="exhibi_collection_image" value="">
		<div id="exhibi-collection-image-preview"></div>
		<button type="button" class="button exhibi-select-collection-image"><?php esc_html_e( 'Choose image', 'exhibi' ); ?></button>
		<p class="description"><?php esc_html_e( 'Choose a landscape image to represent this collection.', 'exhibi' ); ?></p>
	</div>
<?php }
add_action( 'product_collection_add_form_fields', 'exhibi_collection_add_fields' );

function exhibi_collection_edit_fields( $term ) {
	$image_id = absint( get_term_meta( $term->term_id, 'exhibi_collection_image', true ) );
	$image = $image_id ? wp_get_attachment_image_url( $image_id, 'large' ) : '';
	?>
	<tr class="form-field">
		<th scope="row"><label for="exhibi_collection_image"><?php esc_html_e( 'Collection cover image', 'exhibi' ); ?></label></th>
		<td>
			<input type="hidden" id="exhibi_collection_image" name="exhibi_collection_image" value="<?php echo esc_attr( $image_id ); ?>">
			<div id="exhibi-collection-image-preview"><?php if ( $image ) : ?><img src="<?php echo esc_url( $image ); ?>" style="max-width:320px;height:auto;display:block;margin-bottom:10px"><?php endif; ?></div>
			<button type="button" class="button exhibi-select-collection-image"><?php esc_html_e( 'Choose image', 'exhibi' ); ?></button>
			<button type="button" class="button exhibi-remove-collection-image"><?php esc_html_e( 'Remove image', 'exhibi' ); ?></button>
		</td>
	</tr>
	<?php
}
add_action( 'product_collection_edit_form_fields', 'exhibi_collection_edit_fields' );

function exhibi_save_collection_image( $term_id ) {
	if ( isset( $_POST['exhibi_collection_image'] ) ) {
		update_term_meta( $term_id, 'exhibi_collection_image', absint( $_POST['exhibi_collection_image'] ) );
	}
}
add_action( 'created_product_collection', 'exhibi_save_collection_image' );
add_action( 'edited_product_collection', 'exhibi_save_collection_image' );

function exhibi_admin_media( $hook ) {
	if ( 'edit-tags.php' !== $hook && 'term.php' !== $hook ) return;
	$screen = get_current_screen();
	if ( ! $screen || 'product_collection' !== $screen->taxonomy ) return;
	wp_enqueue_media();
	$script = <<<'JS'
jQuery(function($) {
	let frame;

	$('.exhibi-select-collection-image').on('click', function(e) {
		e.preventDefault();

		if (frame) {
			frame.open();
			return;
		}

		frame = wp.media({
			title: 'Choose collection cover',
			button: { text: 'Use image' },
			multiple: false
		});

		frame.on('select', function() {
			const item = frame.state().get('selection').first().toJSON();
			$('#exhibi_collection_image').val(item.id);

			const preview = $('<img>', {
				src: item.url,
				css: {
					maxWidth: '320px',
					height: 'auto',
					display: 'block',
					marginBottom: '10px'
				}
			});

			$('#exhibi-collection-image-preview').empty().append(preview);
		});

		frame.open();
	});

	$('.exhibi-remove-collection-image').on('click', function(e) {
		e.preventDefault();
		$('#exhibi_collection_image').val('');
		$('#exhibi-collection-image-preview').empty();
	});
});
JS;

	wp_add_inline_script( 'jquery-core', $script );
}
add_action( 'admin_enqueue_scripts', 'exhibi_admin_media' );

/** Customiser controls for the homepage introduction. */
function exhibi_customize_register( $wp_customize ) {
	$wp_customize->add_section( 'exhibi_homepage', array( 'title' => __( 'Exhibi homepage', 'exhibi' ), 'priority' => 30 ) );
	$fields = array(
		'exhibi_eyebrow' => array( 'Homepage eyebrow', 'Art-directed PSD mockups · For designers' ),
		'exhibi_heading' => array( 'Homepage heading', 'Mockups with a point of view.' ),
		'exhibi_intro' => array( 'Homepage introduction', 'Distinctive scenes. Considered light. Layered PSDs made for designers and creative studios.' ),
		'exhibi_about' => array( 'Studio introduction', 'A mockup studio for designers who care how their work is seen.' ),
	);
	foreach ( $fields as $id => $field ) {
		$wp_customize->add_setting( $id, array( 'default' => $field[1], 'sanitize_callback' => 'sanitize_textarea_field' ) );
		$wp_customize->add_control( $id, array( 'label' => $field[0], 'section' => 'exhibi_homepage', 'type' => 'textarea' ) );
	}
}
add_action( 'customize_register', 'exhibi_customize_register' );

/** WooCommerce catalog presentation. */
add_filter( 'loop_shop_per_page', function() { return 12; }, 20 );
add_filter( 'woocommerce_get_image_size_thumbnail', function( $size ) { return array( 'width' => 720, 'height' => 900, 'crop' => 1 ); } );
add_filter( 'woocommerce_get_image_size_single', function( $size ) { return array( 'width' => 1600, 'height' => 1600, 'crop' => 0 ); } );

function exhibi_product_card_badge() {
	global $product;
	if ( ! $product ) return;
	if ( $product->is_downloadable() ) {
		echo '<span class="product-format">' . esc_html__( 'Digital download', 'exhibi' ) . '</span>';
	}
}
add_action( 'woocommerce_before_shop_loop_item_title', 'exhibi_product_card_badge', 8 );

/** Use the WordPress media library and responsive image sizes throughout the theme. */
add_filter( 'wp_lazy_loading_enabled', '__return_true' );

/** Seed starter collections only when WooCommerce is active and the taxonomy exists. */
function exhibi_seed_collections() {
	if ( ! taxonomy_exists( 'product_collection' ) ) {
		return;
	}

	$defaults = array(
		'restaurant-hospitality' => array( 'Restaurant & Hospitality', 'A curated collection of mockups for restaurants, cafés, bars and independent hospitality brands.' ),
		'coffee-packaging' => array( 'Coffee & Packaging', 'Packaging, cups and everyday objects for coffee and food brands.' ),
		'print-paper' => array( 'Print & Paper', 'Menus, posters, stationery and tactile printed matter.' ),
		'retail-lifestyle' => array( 'Retail & Lifestyle', 'Objects, apparel and retail scenes for independent labels.' ),
	);

	foreach ( $defaults as $slug => $term ) {
		if ( ! term_exists( $slug, 'product_collection' ) ) {
			wp_insert_term( $term[0], 'product_collection', array( 'slug' => $slug, 'description' => $term[1] ) );
		}
	}
}
add_action( 'init', 'exhibi_seed_collections', 21 );
