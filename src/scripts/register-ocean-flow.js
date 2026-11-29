// The portfolio replaces its detail markup on language changes and Astro navigation.
class OceanCaseFlow extends HTMLElement {
  async connectedCallback() {
    const ticket = (this.ticket = Symbol());
    try {
      const { mountFlow } = await this.constructor.load();
      if (this.isConnected && ticket === this.ticket) this.dispose = mountFlow(this);
    } catch (error) {
      console.error('Workflow could not load', error);
    }
  }
  disconnectedCallback() {
    this.ticket = null;
    this.dispose?.();
    this.dispose = null;
  }
}
OceanCaseFlow.load = () => import('./ocean-flow/Flow.jsx');
class P05CaseFlow extends OceanCaseFlow {
  static load = () => import('./p05-flow/Flow.jsx');
}
if (!customElements.get('p05-case-flow')) customElements.define('p05-case-flow', P05CaseFlow);
if (!customElements.get('ocean-case-flow')) customElements.define('ocean-case-flow', OceanCaseFlow);

class MilkLabPart extends OceanCaseFlow {
  static load = () => import('./milk-flow/Flow.jsx');
}
if (!customElements.get('milk-lab-part')) customElements.define('milk-lab-part', MilkLabPart);
