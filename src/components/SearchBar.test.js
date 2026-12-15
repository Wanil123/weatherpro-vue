import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SearchBar from './SearchBar.vue'

function mountBar() {
  return mount(SearchBar, {
    global: {
      directives: { ripple: {} }
    }
  })
}

describe('SearchBar', () => {
  it('emits the typed city', async () => {
    const wrapper = mountBar()
    await wrapper.find('input').setValue('Paris, FR')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.emitted('search')?.[0]).toEqual(['Paris, FR'])
  })

  it('does not search an empty field', async () => {
    const wrapper = mountBar()
    await wrapper.find('form').trigger('submit')
    expect(wrapper.emitted('search')).toBeUndefined()
  })

  it('asks for geolocation from the second button', async () => {
    const wrapper = mountBar()
    const buttons = wrapper.findAll('button')
    await buttons[1].trigger('click')
    expect(wrapper.emitted('geolocate')).toHaveLength(1)
  })
})
