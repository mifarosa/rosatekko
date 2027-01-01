class_name Palette
## A tea-house okey table: blue limewash, walnut, green baize and ivory tiles.

const WALL := Color("a9cdd2")
const WAINSCOT := Color("74a5ad")
const FELT := Color("17684b")
const FELT_DARK := Color("105039")
const FELT_LINE := Color("5fa98a")
const WOOD := Color("9a5b30")
const WOOD_DARK := Color("63351a")
const WOOD_LIGHT := Color("bc8050")
const IVORY := Color("fff8e7")
const IVORY_SHADE := Color("d3bf92")
const INK := Color("2a1d17")
const INK_SOFT := Color("6b574b")
const RED := Color("c1272d")
const RED_DARK := Color("86161b")

## The four colours of a classic okey set, by Tiles.Suit.
const SUITS: Array[Color] = [Color("c1272d"), Color("bf7a00"), Color("1557a8"), Color("22201f")]

static var _fonts := {}


## Condensed black, for numbers, titles and tile names. The body font is the default everywhere.
static func display_font() -> Font:
	return _font("res://assets/fonts/SofiaSansExtraCondensed_900Black.ttf")


static func bold_font() -> Font:
	return _font("res://assets/fonts/SofiaSans_800ExtraBold.ttf")


static func body_font() -> Font:
	return _font("res://assets/fonts/SofiaSans_500Medium.ttf")


static func _font(path: String) -> Font:
	if not _fonts.has(path):
		_fonts[path] = load(path)
	return _fonts[path]
