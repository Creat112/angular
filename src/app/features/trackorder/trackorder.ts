import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '@core/services/api/api.service';

@Component({
  selector: 'app-trackorder',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './trackorder.html',
  styleUrl: './trackorder.css',
})
export class Trackorder {
  query = '';
  result: unknown = null;
  error = '';

  constructor(private api: ApiService) {}

  track(): void {
    this.error = '';
    this.result = null;
    this.api.trackOrder(this.query).subscribe({
      next: (res) => {
        if (res.status === 'success') {
          this.result = res.data;
        } else {
          this.error = res.message || 'Order not found';
        }
      },
      error: () => (this.error = 'Order not found'),
    });
  }
}
