import { z } from 'zod';
export const schemas = {
  pages: {
    home: z.object({
      "hero": z.object({
        "headline": z.string(),
        "subheadline": z.string(),
        "cta_primary": z.string(),
        "cta_secondary": z.string()
      }),
      "services": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "description": z.string()
      })),
      "personal_banking": z.object({
        "headline": z.string(),
        "description": z.string(),
        "features": z.array(z.string()),
        "cta": z.string()
      }),
      "business_banking": z.object({
        "headline": z.string(),
        "description": z.string(),
        "features": z.array(z.string()),
        "cta": z.string()
      }),
      "digital_section": z.object({
        "headline": z.string(),
        "description": z.string()
      }),
      "security": z.object({
        "headline": z.string(),
        "description": z.string(),
        "pillars": z.array(z.object({
          "id": z.string(),
          "title": z.string(),
          "description": z.string()
        }))
      }),
      "stats": z.array(z.object({
        "id": z.string(),
        "value": z.string(),
        "label": z.string()
      })),
      "faq": z.array(z.object({
        "id": z.string(),
        "question": z.string(),
        "answer": z.string()
      })),
      "contact": z.object({
        "headline": z.string(),
        "description": z.string(),
        "email": z.string(),
        "phone": z.string(),
        "hours": z.string()
      })
    }),
    personal_banking: z.object({
      "hero": z.object({
        "eyebrow": z.string(),
        "headline": z.string(),
        "description": z.string(),
        "primary_cta": z.string(),
        "secondary_cta": z.string()
      }),
      "products": z.array(z.object({
        "id": z.string(),
        "eyebrow": z.string(),
        "title": z.string(),
        "description": z.string(),
        "link_label": z.string(),
        "link_href": z.string()
      })),
      "benefits_eyebrow": z.string(),
      "benefits_headline": z.string(),
      "benefits_description": z.string(),
      "benefits": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "description": z.string()
      })),
      "photo_eyebrow": z.string(),
      "photo_headline": z.string(),
      "photo_description": z.string(),
      "photo_cta": z.string(),
      "cta_headline": z.string(),
      "cta_description": z.string(),
      "cta_button": z.string()
    }),
    checking_accounts: z.object({
      "hero": z.object({
        "eyebrow": z.string(),
        "headline": z.string(),
        "description": z.string()
      }),
      "account_types": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "description": z.string(),
        "features": z.array(z.string())
      })),
      "cta_headline": z.string(),
      "cta_description": z.string(),
      "cta_button": z.string()
    }),
    business_banking: z.object({
      "hero": z.object({
        "eyebrow": z.string(),
        "headline": z.string(),
        "description": z.string()
      }),
      "features": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "description": z.string()
      })),
      "cta_headline": z.string(),
      "cta_description": z.string(),
      "cta_button": z.string()
    }),
    savings_accounts: z.object({
      "hero": z.object({
        "eyebrow": z.string(),
        "headline": z.string(),
        "description": z.string()
      }),
      "benefits": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "description": z.string()
      })),
      "cta_headline": z.string(),
      "cta_description": z.string(),
      "cta_button": z.string()
    }),
    loans: z.object({
      "hero": z.object({
        "eyebrow": z.string(),
        "headline": z.string(),
        "description": z.string()
      }),
      "loan_types": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "description": z.string(),
        "features": z.array(z.string())
      })),
      "cta_headline": z.string(),
      "cta_description": z.string(),
      "cta_button": z.string()
    }),
    debit_cards: z.object({
      "hero": z.object({
        "eyebrow": z.string(),
        "headline": z.string(),
        "description": z.string()
      }),
      "features": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "description": z.string()
      })),
      "cta_headline": z.string(),
      "cta_description": z.string(),
      "cta_button": z.string()
    }),
    money_transfers: z.object({
      "hero": z.object({
        "eyebrow": z.string(),
        "headline": z.string(),
        "description": z.string()
      }),
      "transfer_types": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "description": z.string(),
        "details": z.array(z.string())
      })),
      "cta_headline": z.string(),
      "cta_description": z.string(),
      "cta_button": z.string()
    }),
    contact: z.object({
      "hero": z.object({
        "eyebrow": z.string(),
        "headline": z.string(),
        "description": z.string()
      }),
      "email": z.string(),
      "phone": z.string(),
      "hours_weekday": z.string(),
      "hours_weekend": z.string(),
      "form_headline": z.string(),
      "form_description": z.string()
    }),
    about: z.object({
      "hero": z.object({
        "eyebrow": z.string(),
        "headline": z.string(),
        "description": z.string()
      }),
      "mission": z.string(),
      "values": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "description": z.string()
      })),
      "stats": z.array(z.object({
        "id": z.string(),
        "value": z.string(),
        "label": z.string()
      }))
    }),
    login: z.object({
      "headline": z.string(),
      "subheadline": z.string(),
      "username_label": z.string(),
      "password_label": z.string(),
      "submit_button": z.string(),
      "no_account_text": z.string(),
      "open_account_link": z.string(),
      "help_text": z.string(),
      "contact_link": z.string()
    }),
    open_account: z.object({
      "headline": z.string(),
      "subheadline": z.string(),
      "why_headline": z.string(),
      "benefits": z.array(z.string()),
      "submit_button": z.string(),
      "success_headline": z.string(),
      "success_ref_label": z.string(),
      "success_body": z.string(),
      "already_have_account": z.string(),
      "sign_in_link": z.string()
    }),
    dashboard: z.object({
      "section_accounts": z.string(),
      "section_quick_actions": z.string(),
      "section_transactions": z.string(),
      "show_all": z.string(),
      "sign_out": z.string(),
      "error_message": z.string()
    }),
    admin_overview: z.object({
      "heading": z.string(),
      "subheading": z.string(),
      "stats": z.object({
        "depositsLabel": z.string(),
        "depositsSub": z.string(),
        "customersLabel": z.string(),
        "customersSub": z.string(),
        "applicationsLabel": z.string(),
        "applicationsSub": z.string(),
        "messagesLabel": z.string(),
        "pendingLabel": z.string(),
        "pendingSub": z.string(),
        "approvalLabel": z.string(),
        "approvalValue": z.string(),
        "approvalSub": z.string()
      }),
      "recentApplicationsTitle": z.string(),
      "recentMessagesTitle": z.string(),
      "viewAllLabel": z.string()
    }),
    admin_applications: z.object({
      "heading": z.string(),
      "subheading": z.string(),
      "searchPlaceholder": z.string(),
      "noResults": z.string(),
      "detailTitle": z.string(),
      "closeLabel": z.string(),
      "approveLabel": z.string(),
      "rejectLabel": z.string()
    }),
    admin_messages: z.object({
      "heading": z.string(),
      "subheading": z.string(),
      "searchPlaceholder": z.string(),
      "noResults": z.string(),
      "detailTitle": z.string(),
      "fromLabel": z.string(),
      "subjectLabel": z.string(),
      "receivedLabel": z.string(),
      "messageLabel": z.string()
    }),
    admin_customers: z.object({
      "heading": z.string(),
      "subheading": z.string(),
      "searchPlaceholder": z.string(),
      "noCustomers": z.string(),
      "loading": z.string(),
      "selectPrompt": z.string()
    }),
    dashboard_accounts: z.object({
      "heading": z.string(),
      "subheading": z.string(),
      "allTransactionsLabel": z.string(),
      "noTransactionsLabel": z.string(),
      "accountNumberLabel": z.string(),
      "routingNumberLabel": z.string(),
      "routingNumber": z.string(),
      "openedLabel": z.string(),
      "typeLabel": z.string(),
      "apyLabel": z.string()
    }),
    dashboard_transfers: z.object({
      "heading": z.string(),
      "subheading": z.string(),
      "fromLabel": z.string(),
      "toLabel": z.string(),
      "amountLabel": z.string(),
      "amountPlaceholder": z.string(),
      "memoLabel": z.string(),
      "memoPlaceholder": z.string(),
      "submitLabel": z.string(),
      "confirmHeading": z.string(),
      "confirmLabel": z.string(),
      "cancelLabel": z.string(),
      "successHeading": z.string(),
      "successMessage": z.string(),
      "newTransferLabel": z.string(),
      "recentHeading": z.string()
    }),
    dashboard_statements: z.object({
      "heading": z.string(),
      "subheading": z.string(),
      "downloadLabel": z.string(),
      "exportHeading": z.string(),
      "exportDescription": z.string(),
      "exportLabel": z.string(),
      "fromDateLabel": z.string(),
      "toDateLabel": z.string(),
      "noStatementsLabel": z.string()
    }),
    dashboard_savings: z.object({
      "heading": z.string(),
      "subheading": z.string(),
      "addGoalLabel": z.string(),
      "targetLabel": z.string(),
      "savedLabel": z.string(),
      "remainingLabel": z.string(),
      "completedLabel": z.string(),
      "goals": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "target": z.number(),
        "saved": z.number(),
        "emoji": z.string(),
        "deadline": z.string()
      }))
    }),
    dashboard_settings: z.object({
      "heading": z.string(),
      "subheading": z.string(),
      "profileHeading": z.string(),
      "nameLabel": z.string(),
      "emailLabel": z.string(),
      "phoneLabel": z.string(),
      "addressLabel": z.string(),
      "saveLabel": z.string(),
      "savedLabel": z.string(),
      "securityHeading": z.string(),
      "changePasswordLabel": z.string(),
      "currentPasswordLabel": z.string(),
      "newPasswordLabel": z.string(),
      "confirmPasswordLabel": z.string(),
      "updatePasswordLabel": z.string(),
      "notificationsHeading": z.string(),
      "notifications": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "description": z.string(),
        "enabled": z.boolean()
      }))
    }),
    admin_setup: z.object({
      "heading": z.string(),
      "subheading": z.string(),
      "nameLabel": z.string(),
      "emailLabel": z.string(),
      "passwordLabel": z.string(),
      "confirmLabel": z.string(),
      "submitLabel": z.string(),
      "loadingLabel": z.string(),
      "successCta": z.string()
    }),
    admin_login: z.object({
      "heading": z.string(),
      "subheading": z.string(),
      "emailLabel": z.string(),
      "passwordLabel": z.string(),
      "submitLabel": z.string(),
      "loadingLabel": z.string(),
      "setupLink": z.string(),
      "setupPrompt": z.string()
    })
  }
};
export type Schemas = typeof schemas;