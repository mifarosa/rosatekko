class_name Art
## Every drawing in the game, kept as SVG markup and turned into textures on first use.
## Glyphs live in a 24x24 box. {c} is the drawing's colour, {k} the colour of cut-out details.

const GLYPHS := {
	"cay": '<path fill="{c}" d="M6.8 1.5h10.4c.2 3-1.3 4.7-1.3 7 0 2.2 1.9 3.3 1.9 6 0 3-2 4.8-4.3 4.8h-3c-2.3 0-4.3-1.8-4.3-4.8 0-2.7 1.9-3.8 1.9-6 0-2.3-1.5-4-1.3-7z"/><path fill="{k}" d="M8.8 3.2h6.4c0 .8-.2 1.5-.4 2.2H9.2c-.2-.7-.4-1.4-.4-2.2z"/><path stroke="{k}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M8.5 14.2c0-1.2.5-2 1.1-2.9"/><path fill="{c}" d="M3 20.3h18c-.6 1.7-2 2.5-4 2.5H7c-2 0-3.4-.8-4-2.5z"/>',
	"simit": '<circle cx="12" cy="12" r="7.9" fill="none" stroke="{c}" stroke-width="6.8"/><ellipse cx="12.02" cy="3.94" rx="1.3" ry="0.75" fill="{k}" transform="rotate(20 12.02 3.94)"/><ellipse cx="17.52" cy="6.34" rx="1.3" ry="0.75" fill="{k}" transform="rotate(70 17.52 6.34)"/><ellipse cx="19.93" cy="11.68" rx="1.3" ry="0.75" fill="{k}" transform="rotate(100 19.93 11.68)"/><ellipse cx="17.7" cy="17.35" rx="1.3" ry="0.75" fill="{k}" transform="rotate(140 17.7 17.35)"/><ellipse cx="12.36" cy="19.93" rx="1.3" ry="0.75" fill="{k}" transform="rotate(10 12.36 19.93)"/><ellipse cx="6.52" cy="17.7" rx="1.3" ry="0.75" fill="{k}" transform="rotate(50 6.52 17.7)"/><ellipse cx="4.11" cy="12.36" rx="1.3" ry="0.75" fill="{k}" transform="rotate(80 4.11 12.36)"/><ellipse cx="6.34" cy="6.52" rx="1.3" ry="0.75" fill="{k}" transform="rotate(130 6.34 6.52)"/>',
	"nazar": '<circle cx="12" cy="12" r="11" fill="{c}"/><circle cx="12" cy="13" r="7.2" fill="{k}"/><circle cx="12" cy="13.6" r="4.6" fill="{c}"/><circle cx="10.6" cy="12.2" r="1.4" fill="{k}"/>',
	"kahve": '<path stroke="{c}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M14 11.2l8-5.6"/><path fill="{c}" d="M2 8.2h13.6l-1.7 3.4c1.8 1.7 2.5 3.6 2.5 5.9 0 3.4-1.9 5.3-4.5 5.3H6c-2.6 0-4.5-1.9-4.5-5.3 0-2.3.8-4.2 2.5-5.9z"/><path stroke="{k}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M4.6 17c0-1.4.5-2.5 1.3-3.3"/><path stroke="{c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M6.5 5.4c-1.2-1.3 1.2-2.3 0-3.9M11 5.4c-1.2-1.3 1.2-2.3 0-3.9"/>',
	"spoon": '<g transform="rotate(45 12 12)"><ellipse cx="12" cy="3.2" rx="4.1" ry="5.6" fill="{c}"/><path stroke="{k}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M10 2.8c0-1.3.5-2.3 1.2-3"/><path fill="{c}" d="M11 8h2l.5 11.5c.6.7 1 1.7 1 2.9 0 1.9-1 3.2-2.5 3.2s-2.5-1.3-2.5-3.2c0-1.2.4-2.2 1-2.9z"/></g>',
	"kibitz": '<circle fill="{c}" cx="16.5" cy="7" r="3.6"/><path fill="{c}" d="M10.5 20.5c0-5.5 2.4-8 6-8s6 2.5 6 8z"/><circle fill="{c}" stroke="{k}" stroke-width="1.5" cx="8.2" cy="8.4" r="4.6"/><path fill="{c}" stroke="{k}" stroke-width="1.5" d="M.8 23c0-6.2 2.9-9 7.4-9s7.4 2.8 7.4 9z"/>',
	"handoff": '<rect fill="{c}" x="8.8" y="7.5" width="6.4" height="9" rx="1.3"/><path stroke="{c}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M3.2 9.5A9.5 9.5 0 0 1 19 5.2"/><path fill="{c}" d="M21.6 1.5l.3 7.2-6.5-2.7z"/><path stroke="{c}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M20.8 14.5A9.5 9.5 0 0 1 5 18.8"/><path fill="{c}" d="M2.4 22.5l-.3-7.2 6.5 2.7z"/>',
	"okey": '<g><g><path fill="#C1272D" d="M12 12V.8l3.3 3.3h4.6v4.6L23.2 12z"/></g><g transform="rotate(90 12 12)"><path fill="#BF7A00" d="M12 12V.8l3.3 3.3h4.6v4.6L23.2 12z"/></g><g transform="rotate(180 12 12)"><path fill="#1557A8" d="M12 12V.8l3.3 3.3h4.6v4.6L23.2 12z"/></g><g transform="rotate(270 12 12)"><path fill="#22201F" d="M12 12V.8l3.3 3.3h4.6v4.6L23.2 12z"/></g><circle cx="12" cy="12" r="3.6" fill="{k}"/></g>',
	"teas": '<g><circle cx="12" cy="2.4" r="1.6" fill="none" stroke="#63351A" stroke-width="1.3"/><path stroke="#63351A" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M12 4L1.8 19.5M12 4l10.2 15.5"/><g><path fill="#C1272D" d="M6 10h5.4c.1 1.5-.7 2.3-.7 3.5 0 1.1 1 1.7 1 3 0 1.6-1 2.5-2.2 2.5H7.9c-1.2 0-2.2-.9-2.2-2.5 0-1.3 1-1.9 1-3 0-1.2-.8-2-.7-3.5z"/><rect fill="{k}" x="7" y="10.9" width="3.4" height="1.2"/></g><g><path fill="#C1272D" d="M12.6 10h5.4c.1 1.5-.7 2.3-.7 3.5 0 1.1 1 1.7 1 3 0 1.6-1 2.5-2.2 2.5H14.5c-1.2 0-2.2-.9-2.2-2.5 0-1.3 1-1.9 1-3 0-1.2-.8-2-.7-3.5z"/><rect fill="{k}" x="13.6" y="10.9" width="3.4" height="1.2"/></g><rect x="0.8" y="19.3" width="22.4" height="3.2" rx="1.6" fill="#9A5B30"/></g>',
	"knock": '<path stroke="{c}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M3.2 5.5L1.5 3.5M7.5 3.5L7 1M12.2 3.5l1-2.4"/><path fill="{c}" d="M3 10.5c0-2.3 1.5-3.7 3.6-3.7h9.6c3.4 0 5.3 2.3 5.3 5.7v3.2c0 3-1.2 4.3-1.2 7.3H9.8c0-2.3-.8-3-2.6-3.7C4.3 18.2 3 16.8 3 14.3z"/><path stroke="{k}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M7.2 7.5v5.2M11.2 7.5v5.2M15.2 7.5v5.2M4 14.2h9.5c1.5 0 2.2.7 2.2 1.7s-.7 1.7-2.2 1.7h-2.7"/>',
	"back": '<path stroke="{c}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M14.5 5l-7 7 7 7"/>',
	"star": '<path fill="{c}" fill-rule="evenodd" d="M12 .8l3.3 3.3h4.6v4.6L23.2 12l-3.3 3.3v4.6h-4.6L12 23.2l-3.3-3.3H4.1v-4.6L.8 12l3.3-3.3V4.1h4.6zM12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z"/>',
}

## Neighbours from the chest up, in a 94x90 box; the edge of the table hides the rest.
const FACES := {
	"perihan": '<g transform="translate(-3 -7)"><g><path fill="#8A2F5C" d="M10 100c2-20 18-26 40-26s38 6 40 26z"/><ellipse cx="50" cy="40" rx="31" ry="27" fill="#5B2E22"/><g><rect x="19" y="20" width="16" height="12" rx="5" fill="#F08DB0"/><path stroke="#B94C78" stroke-width="2" d="M24 20v12M30 20v12"/></g><g><rect x="34" y="11" width="16" height="12" rx="5" fill="#F08DB0"/><path stroke="#B94C78" stroke-width="2" d="M39 11v12M45 11v12"/></g><g><rect x="50" y="11" width="16" height="12" rx="5" fill="#F08DB0"/><path stroke="#B94C78" stroke-width="2" d="M55 11v12M61 11v12"/></g><g><rect x="65" y="20" width="16" height="12" rx="5" fill="#F08DB0"/><path stroke="#B94C78" stroke-width="2" d="M70 20v12M76 20v12"/></g><ellipse cx="50" cy="54" rx="24" ry="26" fill="#EDB48C"/><g fill="#2A1D17"><circle cx="40" cy="53" r="3.2"/><circle cx="60" cy="53" r="3.2"/></g><g fill="none" stroke="#2A1D17" stroke-width="2.5"><circle cx="39.5" cy="53" r="8"/><circle cx="60.5" cy="53" r="8"/><path d="M47.5 53h5M32 42q6-4 13-1M55 39q7-5 13 1"/></g><path fill="#B3293F" d="M42 68q8 7 16 0q-8-3-16 0z"/></g></g>',
	"riza": '<g transform="translate(-3 -7)"><g><path fill="#33566B" d="M8 100c2-20 18-25 42-25s40 5 42 25z"/><path fill="#FFF8E7" d="M42 76h16l-8 14z"/><ellipse cx="50" cy="53" rx="26" ry="27" fill="#D99A6C"/><path fill="#6B5A45" d="M19 38c2-17 15-24 32-24s31 8 31 22c-8 5-20 6-32 6-10 0-22 0-31-4z"/><path fill="#4D3F2F" d="M19 38c12 4 40 6 63-2 2 5-3 9-10 10-16 2-42 1-53-8z"/><g fill="#2A1D17"><circle cx="39" cy="54" r="3.2"/><circle cx="61" cy="54" r="3.2"/></g><path fill="#C27F52" d="M50 55q6 8 0 11q-6-3 0-11z"/><path fill="#2D211C" d="M50 65c7-3 17-1 21 8-8 3-15 1-21-2-6 3-13 5-21 2 4-9 14-11 21-8z"/></g></g>',
	"defne": '<g transform="translate(-3 -7)"><g><path fill="#E2761B" d="M12 100c2-18 18-24 38-24s36 6 38 24z"/><path fill="#1F1B2E" d="M20 82V46c0-20 13-31 30-31s30 11 30 31v36H66V46H34v36z"/><ellipse cx="50" cy="53" rx="23" ry="26" fill="#F2C39D"/><path fill="#1F1B2E" d="M26 46c0-16 9-24 24-24s24 8 24 24c-8-4-40-4-48 0z"/><g fill="#2A1D17"><circle cx="40" cy="56" r="3.2"/><circle cx="60" cy="56" r="3.2"/></g><path fill="none" stroke="#2A1D17" stroke-width="2.5" stroke-linecap="round" d="M44 69q8 5 13-2"/><path fill="none" stroke="#C1272D" stroke-width="6" d="M20 50C20 26 32 11 50 11s30 15 30 39"/><rect x="13" y="45" width="13" height="22" rx="6" fill="#C1272D"/><rect x="74" y="45" width="13" height="22" rx="6" fill="#C1272D"/></g></g>',
}

const SPOON_ACROSS := '<path fill="#DCE3E6" stroke="#2A1D17" stroke-width="2" stroke-linejoin="round" d="M36 13l66-3c6-3 16-1 16 5.5S108 24 102 21l-66-3z"/><ellipse cx="21" cy="15.5" rx="19" ry="13" fill="#DCE3E6" stroke="#2A1D17" stroke-width="2"/><ellipse cx="21" cy="16.5" rx="13" ry="8" fill="#77868C" fill-opacity="0.55"/>'

# Large enough for the biggest tile on a sharp phone screen; mipmaps cover the small sizes.
const GLYPH_PIXELS := 256.0

static var _textures := {}


static func glyph(glyph_name: String, color: Color, cut: Color = Palette.IVORY) -> Texture2D:
	var key := "%s %s %s" % [glyph_name, color.to_html(false), cut.to_html(false)]
	if not _textures.has(key):
		var markup: String = GLYPHS[glyph_name]
		markup = markup.replace("{c}", "#" + color.to_html(false)).replace("{k}", "#" + cut.to_html(false))
		_textures[key] = _render(markup, Vector2(24, 24), GLYPH_PIXELS)
	return _textures[key]


static func face(face_name: String) -> Texture2D:
	if not _textures.has(face_name):
		_textures[face_name] = _render(FACES[face_name], Vector2(94, 90), GLYPH_PIXELS)
	return _textures[face_name]


static func spoon_across() -> Texture2D:
	if not _textures.has("spoon_across"):
		_textures["spoon_across"] = _render(SPOON_ACROSS, Vector2(120, 31), GLYPH_PIXELS * 2)
	return _textures["spoon_across"]


static func _render(markup: String, box: Vector2, pixels_wide: float) -> Texture2D:
	var svg := '<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d">' % [box.x, box.y, box.x, box.y]
	var image := Image.new()
	var error := image.load_svg_from_string(svg + markup + "</svg>", pixels_wide / box.x)
	if error != OK:
		push_error("Could not draw an SVG: %s" % error_string(error))
		return PlaceholderTexture2D.new()
	# Transparent pixels are black by default and would leave a dark rim when scaled.
	image.fix_alpha_edges()
	image.generate_mipmaps()
	return ImageTexture.create_from_image(image)
