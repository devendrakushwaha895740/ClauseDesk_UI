import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { CreatePolicyRequest, Policy, PolicyService } from '../../services/policy.service';

interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
}

interface BotAssistantResponse {
  reply?: string;
  suggestedForm?: Partial<CreatePolicyRequest>;
}

@Component({
  selector: 'app-policies',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './policies.html',
  styleUrl: './policies.css'
})
export class Policies implements OnInit {
  private policyService = inject(PolicyService);
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);

  private botApiUrl = 'http://localhost:8000/api/form-assistant';

  policies: Policy[] = [];
  loading = false;
  submitting = false;
  errorMsg = '';

  newPolicy: CreatePolicyRequest = {
    title: '',
    description: '',
    category: ''
  };

  botInput = '';
  botLoading = false;
  chatMessages: ChatMessage[] = [
    {
      sender: 'bot',
      text: 'Namaste! Policy form bharne mein koi doubt ho—jaise category, coverage details, ya eligibility—toh yahan poochho.'
    }
  ];

  ngOnInit(): void {
    this.loadPolicies();
  }

  loadPolicies(): void {
    this.loading = true;
    this.errorMsg = '';
    this.cdr.detectChanges();

    this.policyService.getPolicies().subscribe({
      next: (data) => {
        this.policies = data ?? [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err?.status === 401
          ? 'Session expired ya token missing hai. Dobara login karein.'
          : (err?.error?.message || err?.message || 'Policies load karne mein error aaya.');
        this.cdr.detectChanges();
      }
    });
  }

  onCreatePolicy(): void {
    if (!this.newPolicy.title.trim() || !this.newPolicy.description.trim()) {
      this.errorMsg = 'Title aur description dono bharna zaroori hai.';
      this.cdr.detectChanges();
      return;
    }

    this.submitting = true;
    this.errorMsg = '';
    this.cdr.detectChanges();

    const payload: CreatePolicyRequest = {
      title: this.newPolicy.title.trim(),
      description: this.newPolicy.description.trim(),
      category: this.newPolicy.category?.trim() || undefined
    };

    this.policyService.createPolicy(payload).subscribe({
      next: (created) => {
        this.submitting = false;
        this.newPolicy = { title: '', description: '', category: '' };

        if (created) {
          this.policies = [created, ...this.policies];
        }

        this.cdr.detectChanges();
        this.loadPolicies();
      },
      error: (err) => {
        this.submitting = false;
        this.errorMsg = err?.status === 401
          ? 'Unauthorized: Token missing ya invalid hai.'
          : (err?.error?.message || err?.message || 'Policy create karne mein error aaya.');
        this.cdr.detectChanges();
      }
    });
  }

  onAskBot(): void {
    const question = this.botInput.trim();
    if (!question || this.botLoading) {
      return;
    }

    this.chatMessages.push({ sender: 'user', text: question });
    this.botInput = '';
    this.botLoading = true;
    this.cdr.detectChanges();

    this.http.post<BotAssistantResponse>(this.botApiUrl, {
      message: question,
      currentForm: this.newPolicy
    }).subscribe({
      next: (res) => {
        this.botLoading = false;

        if (res?.suggestedForm) {
          this.newPolicy = {
            title: res.suggestedForm.title ?? this.newPolicy.title,
            category: res.suggestedForm.category ?? this.newPolicy.category,
            description: res.suggestedForm.description ?? this.newPolicy.description
          };
        }

        this.chatMessages.push({
          sender: 'bot',
          text: res?.reply || 'Response received.'
        });
        this.cdr.detectChanges();
      },
      error: () => {
        this.botLoading = false;
        this.chatMessages.push({
          sender: 'bot',
          text: 'Python bot service (localhost:8000) abhi reachable nahi hai. Jab bot start hoga toh yahan reply aayega.'
        });
        this.cdr.detectChanges();
      }
    });
  }
}