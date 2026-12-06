import './commands'

beforeEach(() => {
  cy.intercept('POST', '**backtrace.io/**', { statusCode: 200, body: {} })
})
