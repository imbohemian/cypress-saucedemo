/// <reference types="cypress" />

describe('Funcionalidade: Login', () => {
  let users

  before(() => {
    cy.fixture('users').then((data) => { users = data })
  })

  context('Credenciais válidas', () => {
    it('CT01 - deve autenticar o usuário padrão e exibir a vitrine de produtos', () => {
      cy.loginViaUI(users.standard.username, users.standard.password)

      cy.location('pathname').should('eq', '/inventory.html')
      cy.get('[data-test="title"]').should('have.text', 'Products')
      cy.get('[data-test="inventory-item"]').should('have.length', 6)
    })

    it('CT02 - deve encerrar a sessão ao clicar em Logout e bloquear o acesso à vitrine', () => {
      cy.loginViaUI(users.standard.username, users.standard.password)
      cy.location('pathname').should('eq', '/inventory.html')

      cy.get('#react-burger-menu-btn').click()
      cy.get('[data-test="logout-sidebar-link"]').should('be.visible').click()

      cy.location('pathname').should('eq', '/')
      cy.get('[data-test="login-button"]').should('be.visible')
      cy.getCookie('session-username').should('not.exist')
    })
  })

  context('Credenciais inválidas', () => {
    it('CT03 - deve exibir erro ao informar usuário e senha que não existem', () => {
      cy.loginViaUI(users.invalid.username, users.invalid.password)

      cy.get('[data-test="error"]')
        .should('be.visible')
        .and('have.text', 'Epic sadface: Username and password do not match any user in this service')
      cy.location('pathname').should('eq', '/')
    })

    it('CT04 - deve impedir o login de um usuário bloqueado', () => {
      cy.loginViaUI(users.lockedOut.username, users.lockedOut.password)

      cy.get('[data-test="error"]')
        .should('be.visible')
        .and('have.text', 'Epic sadface: Sorry, this user has been locked out.')
      cy.location('pathname').should('eq', '/')
    })
  })

  context('Campos obrigatórios', () => {
    it('CT05 - deve exigir o preenchimento do usuário', () => {
      cy.loginViaUI(null, users.standard.password)

      cy.get('[data-test="error"]').should('have.text', 'Epic sadface: Username is required')
    })

    it('CT06 - deve exigir o preenchimento da senha', () => {
      cy.loginViaUI(users.standard.username, null)

      cy.get('[data-test="error"]').should('have.text', 'Epic sadface: Password is required')
    })

    it('CT07 - deve permitir fechar a mensagem de erro', () => {
      cy.loginViaUI(null, null)
      cy.get('[data-test="error"]').should('be.visible')

      cy.get('[data-test="error-button"]').click()

      cy.get('[data-test="error"]').should('not.exist')
    })
  })

  context('Controle de acesso', () => {
    it('CT08 - deve bloquear o acesso direto à vitrine sem estar autenticado', () => {
      cy.visit('/inventory.html', { failOnStatusCode: false })

      cy.location('pathname').should('eq', '/')
      cy.get('[data-test="error"]')
        .should('have.text', "Epic sadface: You can only access '/inventory.html' when you are logged in.")
    })
  })
})
