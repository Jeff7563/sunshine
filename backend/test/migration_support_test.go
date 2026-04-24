package test

import "testing"

type namedTabler interface {
	TableName() string
}

func entityTableName(t *testing.T, entity interface{}) string {
	t.Helper()
	tabler, ok := entity.(namedTabler)
	if !ok {
		t.Fatalf("entity %T does not implement TableName()", entity)
	}
	return tabler.TableName()
}

func requiredMigrationDependencies() [][2]string {
	return [][2]string{
		{"ac_roles", "ac_account"},
		{"ac_menus_main", "ac_mn_menus_sub"},
		{"pd_product_categories", "pd_product_brands"},
		{"pd_product_brands", "pd_product_models"},
		{"pd_product_models", "pd_product_sub_models"},
		{"pd_product_models", "pd_product_patterns"},
		{"pd_product_groups", "pd_products"},
		{"pd_product_brands", "pd_products"},
		{"pd_products", "pd_product_branches"},
		{"pd_product_categories", "pd_product_branches"},
		{"branches", "st_warehouse"},
		{"branches", "st_inbound"},
		{"branches", "st_repair_jobs"},
		{"branches", "st_transfer_warehouse"},
		{"branches", "sp_purchase"},
		{"branches", "sp_transfer_branch"},
		{"branches", "sp_customer_return"},
		{"branches", "sp_inventory_adjust"},
		{"branches", "sp_picking"},
		{"sp_purchase", "sp_purchase_items"},
		{"sp_return_vendor", "sp_return_vendor_items"},
		{"sp_transfer_branch", "sp_transfer_branch_items"},
		{"sp_transfer_receive", "sp_transfer_receive_items"},
		{"sp_customer_return", "sp_customer_return_items"},
		{"sp_inventory_adjust", "sp_inventory_adjust_items"},
		{"sp_picking", "sp_picking_items"},
		{"st_inbound", "st_inbound_items"},
		{"st_repair_jobs", "st_repair_items"},
		{"st_transfer_branch", "st_transfer_branch_items"},
		{"st_transfer_warehouse", "st_transfer_warehouse_items"},
		{"st_transfer_receiving", "st_transfer_receiving_items"},
	}
}
