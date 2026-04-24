package schema

import (
	"reflect"
	"strings"
	"testing"

	productsentities "sunshine/entities/products"
	sparepartsentities "sunshine/entities/spareparts"
	stockentities "sunshine/entities/stock"
)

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

func TestAllEntities_ParentTablesComeFirst(t *testing.T) {
	entities := AllEntities()
	indexByTable := map[string]int{}

	for i, entity := range entities {
		table := entityTableName(t, entity)
		if _, exists := indexByTable[table]; exists {
			t.Fatalf("duplicate entity table in migration list: %s", table)
		}
		indexByTable[table] = i
	}

	mustComeBefore := [][2]string{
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

	for _, pair := range mustComeBefore {
		parent, child := pair[0], pair[1]
		parentIndex, parentExists := indexByTable[parent]
		childIndex, childExists := indexByTable[child]

		if !parentExists || !childExists {
			t.Fatalf("missing table in migration list: parent=%s(%v) child=%s(%v)", parent, parentExists, child, childExists)
		}

		if parentIndex > childIndex {
			t.Fatalf("invalid migration order: parent table %s(index=%d) must be before child table %s(index=%d)", parent, parentIndex, child, childIndex)
		}
	}
}

func assertFieldTagNotContains(t *testing.T, model interface{}, fieldName, forbidden string) {
	t.Helper()

	field, ok := reflect.TypeOf(model).FieldByName(fieldName)
	if !ok {
		t.Fatalf("field %s not found on %T", fieldName, model)
	}

	tag := string(field.Tag)
	if strings.Contains(tag, forbidden) {
		t.Fatalf("field %T.%s contains forbidden tag %q: %s", model, fieldName, forbidden, tag)
	}
}

func TestBranchRelations_DoNotUseReferencesBranchIDTag(t *testing.T) {
	assertFieldTagNotContains(t, stockentities.Warehouse{}, "Branch", "references:BranchID")
	assertFieldTagNotContains(t, stockentities.StockInbound{}, "Branch", "references:BranchID")
	assertFieldTagNotContains(t, stockentities.RepairJob{}, "Branch", "references:BranchID")
	assertFieldTagNotContains(t, stockentities.TransferBranch{}, "FromBranch", "references:BranchID")
	assertFieldTagNotContains(t, stockentities.TransferBranch{}, "ToBranch", "references:BranchID")
	assertFieldTagNotContains(t, stockentities.TransferWarehouse{}, "Branch", "references:BranchID")
	assertFieldTagNotContains(t, stockentities.TransferReceiving{}, "DispatchBranch", "references:BranchID")
	assertFieldTagNotContains(t, stockentities.TransferReceiving{}, "ReceivingBranch", "references:BranchID")

	assertFieldTagNotContains(t, sparepartsentities.PurchaseSP{}, "Branch", "references:BranchID")
	assertFieldTagNotContains(t, sparepartsentities.TransferBranchSP{}, "FromBranch", "references:BranchID")
	assertFieldTagNotContains(t, sparepartsentities.TransferBranchSP{}, "ToBranch", "references:BranchID")
	assertFieldTagNotContains(t, sparepartsentities.CustomerReturnSP{}, "Branch", "references:BranchID")
	assertFieldTagNotContains(t, sparepartsentities.InventoryAdjustSP{}, "Branch", "references:BranchID")
	assertFieldTagNotContains(t, sparepartsentities.PickingSP{}, "Branch", "references:BranchID")

	assertFieldTagNotContains(t, productsentities.ProductBranch{}, "Branch", "references:BranchID")
}
