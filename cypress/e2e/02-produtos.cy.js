/// <reference types="cypress" />

const toPrices = ($els) => Cypress._.map($els, (el) => Number(el.innerText.replace('$', '')))
const toNames = ($els) => Cypress._.map($els, 'innerText')

describe('Funcionalidade: Vitrine de produtos (ordenação)', () => {
  beforeEach(() => {
    cy.loginAsStandardUser()
  })

  it('CT09 - deve ordenar os produtos por nome de A a Z por padrão', () => {
    cy.get('[data-test="active-option"]').should('have.text', 'Name (A to Z)')
    cy.get('[data-test="inventory-item-name"]').should(($els) => {
      const names = toNames($els)
      expect(names).to.deep.equal([...names].sort())
    })
  })

  it('CT10 - deve ordenar os produtos por nome de Z a A', () => {
    cy.get('[data-test="product-sort-container"]').select('za')

    cy.get('[data-test="active-option"]').should('have.text', 'Name (Z to A)')
    cy.get('[data-test="inventory-item-name"]').should(($els) => {
      const names = toNames($els)
      expect(names).to.deep.equal([...names].sort().reverse())
    })
  })

  it('CT11 - deve ordenar os produtos por preço do menor para o maior', () => {
    cy.get('[data-test="product-sort-container"]').select('lohi')

    cy.get('[data-test="active-option"]').should('have.text', 'Price (low to high)')
    cy.get('[data-test="inventory-item-price"]').should(($els) => {
      const prices = toPrices($els)
      expect(prices).to.deep.equal([...prices].sort((a, b) => a - b))
    })
  })

  it('CT12 - deve ordenar os produtos por preço do maior para o menor', () => {
    cy.get('[data-test="product-sort-container"]').select('hilo')

    cy.get('[data-test="active-option"]').should('have.text', 'Price (high to low)')
    cy.get('[data-test="inventory-item-price"]').should(($els) => {
      const prices = toPrices($els)
      expect(prices).to.deep.equal([...prices].sort((a, b) => b - a))
    })
  })
})
