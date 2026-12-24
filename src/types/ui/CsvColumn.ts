export type CsvColumn<Row> = {
  header: string
  value: (row: Row) => string | number | null | undefined
}
