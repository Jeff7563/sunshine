package schema

import accountentities "sunshine/entities/accounts"

// AccountEntities ตารางด้านผู้ใช้/สิทธิ์
func AccountEntities() []interface{} {
	return []interface{}{
		// Parent tables first
		&accountentities.Role{},
		&accountentities.Menu{},

		// Child tables
		&accountentities.Account{},
		&accountentities.UserMenu{},
	}
}

func AccountHealthEntity() interface{} {
	return &accountentities.Account{}
}
