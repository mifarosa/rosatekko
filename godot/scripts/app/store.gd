class_name Store
## Settings, statistics and the unfinished match, kept in one file on the phone.

const SECTION := "v1"

const DEFAULTS := {
	"settings": {"sound": true, "haptics": true, "auto_knock": false},
	"setup": {"rivals": 2, "level": Bot.Level.MEDIUM, "length": Scoring.Length.SINGLE},
	"stats": {"played": 0, "won": 0},
	## Empty, or {"setup": ..., "state": ...} for a match that can be resumed.
	"game": {},
}

## The tests point this somewhere else, so they never touch a real save.
static var path := "user://catkapi.cfg"

static var _file := ConfigFile.new()


static func open() -> void:
	_file = ConfigFile.new()
	var error := _file.load(path)
	if error != OK and error != ERR_FILE_NOT_FOUND:
		push_warning("Could not read the save, starting fresh: %s" % error_string(error))
		_file = ConfigFile.new()


## A stored value, completed with defaults so that an older save never misses a key.
static func read(key: String) -> Dictionary:
	var stored: Variant = _file.get_value(SECTION, key, {})
	var result: Dictionary = DEFAULTS[key].duplicate(true)
	if stored is Dictionary:
		result.merge(stored, true)
	return result


static func write(key: String, value: Dictionary) -> void:
	_file.set_value(SECTION, key, value)
	# Written next to the old file first, so a crash halfway cannot destroy the save.
	var new_path := path + ".new"
	var error := _file.save(new_path)
	if error == OK:
		error = DirAccess.rename_absolute(new_path, path)
	if error != OK:
		push_warning("Could not save %s: %s" % [key, error_string(error)])
