function check_table_freshness(report_name, table_path, lag_days, date_column) {
  // 1. Limpa totalmente as crases do caminho para manipular a string sem erros
  const cleanPath = table_path.replace(/`/g, "");
  const last_dot = cleanPath.lastIndexOf(".");
  
  // 2. Reconstrói o caminho do metadados com as crases nos lugares certos
  const metadataTable = `\`${cleanPath.substring(0, last_dot + 1)}__TABLES__\``;
  
  // 3. Pega apenas o nome da tabela puro
  const tableNameOnly = cleanPath.substring(last_dot + 1);

  return `
    SELECT
      "${report_name}" AS nome_relatorio,
      MAX(CAST(${date_column} AS TIMESTAMP)) AS dado_mais_recente,
      CASE
        WHEN MAX(CAST(${date_column} AS TIMESTAMP)) >= CAST(DATE_SUB(CURRENT_DATE(), INTERVAL ${lag_days} DAY) AS TIMESTAMP) 
        THEN TRUE
        ELSE FALSE
      END AS status_atualizacao,
      -- Subquery protegida com crases
      (SELECT TIMESTAMP_MILLIS(last_modified_time) FROM ${metadataTable} WHERE table_id = "${tableNameOnly}") AS ultima_modificacao_bq
    FROM
      ${table_path}`;
}

module.exports = { check_table_freshness };