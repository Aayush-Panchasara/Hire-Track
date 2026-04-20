import {
  Directive,
  ElementRef,
  Input,
  OnChanges,
  Renderer2,
  SimpleChanges,
} from '@angular/core';

@Directive({
  selector: '[appStatusColor]',
})
export class StatusColor implements OnChanges {
  @Input('appStatusColor') status!: string | undefined;

  private statusClasses: Record<string, string[]> = {
    wishlist: ['border-l-slate-400', 'hover:border-l-slate-500'],
    applied: ['border-l-blue-500', 'hover:border-l-blue-600'],
    interview: ['border-l-purple-500', 'hover:border-l-purple-600'],
    offer: ['border-l-emerald-500', 'hover:border-l-emerald-600'],
  };
  constructor(
    private el: ElementRef,
    private render: Renderer2,
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    this.applyStyling()
  }

  applyStyling() {
    if (this.status && this.statusClasses[this.status]) {
      this.statusClasses[this.status].forEach((cls) => {
        this.render.addClass(this.el.nativeElement, cls);
      });
    }
  }
}
