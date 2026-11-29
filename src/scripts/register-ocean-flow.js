// The portfolio replaces its detail markup on language changes and Astro navigation.
class OceanCaseFlow extends HTMLElement {
  async connectedCallback() {
    const ticket = (this.ticket = Symbol());
    try {
      const { mountFlow } = await import('./ocean-flow/Flow.jsx');
      if (this.isConnected && ticket === this.ticket) this.dispose = mountFlow(this);
    } catch (error) {
      console.error('OceanScope workflow could not load', error);
    }
  }
  disconnectedCallback() {
    this.ticket = null;
    this.dispose?.();
    this.dispose = null;
  }
}
if (!customElements.get('ocean-case-flow')) customElements.define('ocean-case-flow', OceanCaseFlow);
