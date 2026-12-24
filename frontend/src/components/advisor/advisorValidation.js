// Form limits and quick checks for the AI Advisor (the backend checks everything again).

export const REQUIREMENTS_MAX = 500 // same limits as backend/schemas/aiSchemas.js
export const BUDGET_MAX = 1_000_000

export function validateAdvisorForm({ requirements, budget }) {
  const errors = {}
  const budgetNumber = Number(budget)

  if (requirements.trim() === '') errors.requirements = 'Please describe what you are looking for.'
  else if (requirements.trim().length > REQUIREMENTS_MAX)
    errors.requirements = `Please keep it under ${REQUIREMENTS_MAX} characters.`

  if (budget === '') errors.budget = 'Please enter your total budget.'
  else if (!Number.isInteger(budgetNumber)) errors.budget = 'Please enter a whole number of rupees.'
  else if (budgetNumber <= 0) errors.budget = 'Budget must be more than ₹0.'
  else if (budgetNumber > BUDGET_MAX) errors.budget = 'Please enter a smaller budget.'

  return errors
}
