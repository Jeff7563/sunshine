//go:build cicd

package test

import (
	"fmt"
	"reflect"
	"strings"
	"testing"

	"sunshine/database"
	productsentities "sunshine/entities/products"
	sparepartsentities "sunshine/entities/spareparts"
	stockentities "sunshine/entities/stock"
)

type branchGuardCheck struct {
	label string
	model interface{}
	field string
	why   string
}

func TestMigrationPlan_CICDReport(t *testing.T) {
	t.Log("migration-plan: begin ordered module/table report")

	position := 1
	for _, module := range database.MigrationModules() {
		t.Logf("module=%s count=%d", module.Name, len(module.Entities))
		for _, entity := range module.Entities {
			t.Logf("  %02d. table=%s type=%T", position, entityTableName(t, entity), entity)
			position++
		}
	}
}

func TestHealthCheckEntities_CICDReport(t *testing.T) {
	t.Log("migration-health-check: begin representative entity report")

	for index, entity := range database.MigrationHealthCheckEntities() {
		t.Logf("health-check %02d. name=%s table=%s type=%T", index+1, entity.Name, entityTableName(t, entity.Entity), entity.Entity)
	}
}

func TestMigrationDependencies_CICDReport(t *testing.T) {
	entities := database.AllMigrationEntities()
	indexByTable := map[string]int{}

	for i, entity := range entities {
		indexByTable[entityTableName(t, entity)] = i
	}

	t.Log("migration-dependencies: begin parent -> child checks")
	for _, pair := range requiredMigrationDependencies() {
		parentIndex := indexByTable[pair[0]]
		childIndex := indexByTable[pair[1]]
		t.Logf("dependency parent=%s(index=%d) -> child=%s(index=%d)", pair[0], parentIndex, pair[1], childIndex)
		if parentIndex > childIndex {
			t.Fatalf("invalid migration order: parent=%s(index=%d) after child=%s(index=%d)", pair[0], parentIndex, pair[1], childIndex)
		}
	}
}

func TestBranchGuards_CICDReport(t *testing.T) {
	checks := []branchGuardCheck{
		{label: "stock warehouse branch", model: stockentities.Warehouse{}, field: "Branch", why: "prevent reverse FK on branches when creating st_warehouse"},
		{label: "stock inbound branch", model: stockentities.StockInbound{}, field: "Branch", why: "prevent reverse FK on branches when creating st_inbound"},
		{label: "stock repair branch", model: stockentities.RepairJob{}, field: "Branch", why: "prevent reverse FK on branches when creating st_repair_jobs"},
		{label: "stock transfer branch from", model: stockentities.TransferBranch{}, field: "FromBranch", why: "prevent reverse FK on branches when creating st_transfer_branch"},
		{label: "stock transfer branch to", model: stockentities.TransferBranch{}, field: "ToBranch", why: "prevent reverse FK on branches when creating st_transfer_branch"},
		{label: "stock transfer warehouse branch", model: stockentities.TransferWarehouse{}, field: "Branch", why: "prevent reverse FK on branches when creating st_transfer_warehouse"},
		{label: "stock transfer receiving dispatch", model: stockentities.TransferReceiving{}, field: "DispatchBranch", why: "prevent reverse FK on branches when creating st_transfer_receiving"},
		{label: "stock transfer receiving receiving", model: stockentities.TransferReceiving{}, field: "ReceivingBranch", why: "prevent reverse FK on branches when creating st_transfer_receiving"},
		{label: "products product branches branch", model: productsentities.ProductBranch{}, field: "Branch", why: "prevent reverse FK on branches when creating pd_product_branches"},
		{label: "spareparts purchase branch", model: sparepartsentities.PurchaseSP{}, field: "Branch", why: "prevent reverse FK on branches when creating sp_purchase"},
		{label: "spareparts customer return branch", model: sparepartsentities.CustomerReturnSP{}, field: "Branch", why: "prevent reverse FK on branches when creating sp_customer_return"},
		{label: "spareparts inventory adjust branch", model: sparepartsentities.InventoryAdjustSP{}, field: "Branch", why: "prevent reverse FK on branches when creating sp_inventory_adjust"},
		{label: "spareparts picking branch", model: sparepartsentities.PickingSP{}, field: "Branch", why: "prevent reverse FK on branches when creating sp_picking"},
		{label: "spareparts transfer branch from", model: sparepartsentities.TransferBranchSP{}, field: "FromBranch", why: "prevent reverse FK on branches when creating sp_transfer_branch"},
		{label: "spareparts transfer branch to", model: sparepartsentities.TransferBranchSP{}, field: "ToBranch", why: "prevent reverse FK on branches when creating sp_transfer_branch"},
	}

	t.Log("migration-root-cause: begin branch guard inspection")
	for _, check := range checks {
		field, ok := reflect.TypeOf(check.model).FieldByName(check.field)
		if !ok {
			t.Fatalf("missing field for diagnostic: %s => %T.%s", check.label, check.model, check.field)
		}

		tag := string(field.Tag)
		t.Logf("guard=%s tag=%s why=%s", check.label, tag, check.why)

		if strings.Contains(tag, "references:BranchID") {
			t.Fatalf("root-cause detected for %s: explicit references:BranchID can flip FK direction", check.label)
		}

		if !strings.Contains(tag, "-:migration") {
			t.Fatalf("root-cause detected for %s: missing -:migration guard; tag=%s", check.label, tag)
		}
	}

	t.Log(fmt.Sprintf("migration-root-cause: checked %d branch guards", len(checks)))
}
