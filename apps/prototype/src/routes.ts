import type { Route } from '@huquqim/engine'
import alimony from '@routes/alimony.json'
import salary from '@routes/salary.json'

export const routes: Record<string, Route> = {
  alimony: alimony as unknown as Route,
  salary: salary as unknown as Route,
}
