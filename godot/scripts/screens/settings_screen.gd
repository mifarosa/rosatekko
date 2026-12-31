class_name SettingsScreen
extends Page
## Sound, vibration and automatic knocking.

signal changed(settings: Dictionary)

const ROWS: Array[Array] = [
	["sound", "Sesler", "Taş, kaşık ve masa sesleri."],
	["haptics", "Titreşim", "Sıra sana gelince ve taş atınca telefon titrer."],
	["auto_knock", "Benim yerime masaya vur", "Tek taşın kalınca masaya kendiliğinden vurulur."],
]

var _settings: Dictionary


func _init(settings: Dictionary) -> void:
	super("Ayarlar")
	_settings = settings.duplicate()
	for row: Array in ROWS:
		_add_row(row[0], row[1], row[2])


func _add_row(key: String, title: String, note: String) -> void:
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 16)
	var words := VBoxContainer.new()
	words.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	words.add_child(Ui.paragraph(title, 19, Palette.IVORY, Palette.bold_font()))
	words.add_child(Ui.paragraph(note, 16, Palette.IVORY))
	row.add_child(words)
	var control := Ui.switch(_settings[key], func(is_on: bool) -> void:
		_settings[key] = is_on
		changed.emit(_settings)
	)
	Ui.describe(control, title)
	row.add_child(control)
	content.add_child(row)
