/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function up(knex) {
    return knex.schema.createTable('box_tariffs', (table) => {
        table.increments('id').primary();
        table.date('date').notNullable().index();
        table.string('dt_next_box').notNullable();
        table.string('dt_till_max').notNullable();
        table.string('warehouse_name').notNullable();
        table.decimal('box_delivery_and_storage_expr', 10, 2).notNullable();
        table.decimal('box_delivery_base', 10, 2).notNullable();
        table.decimal('box_delivery_liter', 10, 2).notNullable();
        table.decimal('box_storage_base', 10, 2).notNullable();
        table.decimal('box_storage_liter', 10, 2).notNullable();
        table.decimal('coefficient', 10, 2).notNullable().index();
        table.timestamp('created_at').defaultTo(knex.fn.now());

        // Уникальность для обновления данных за день
        table.unique(['date', 'warehouse_name']);
    });
}

/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function down(knex) {
    return knex.schema.dropTableIfExists('box_tariffs');
}