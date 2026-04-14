import type { Review, LocalComment, MediaType } from "../types/tmdb";
import { getCommentsForMedia, addComment, deleteComment } from "../utils/storage";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("fr-FR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function escapeHtml(text: string): string {
  const div = document.createElement("div");
  div.appendChild(document.createTextNode(text));
  return div.innerHTML;
}

function renderLocalComment(
  comment: LocalComment,
  replies: LocalComment[],
  container: HTMLElement,
  mediaId: number,
  mediaType: MediaType
): HTMLElement {
  const el = document.createElement("div");
  el.className = "comment-item";
  el.dataset.id = comment.id;

  el.innerHTML = `
    <div class="comment-header">
      <span class="comment-author">${escapeHtml(comment.author)}</span>
      <span class="comment-date">${formatDate(comment.created_at)}</span>
      <span class="comment-badge">Local</span>
    </div>
    <p class="comment-content">${escapeHtml(comment.content)}</p>
    <div class="comment-actions">
      <button class="btn-reply" data-parent="${comment.id}">Répondre</button>
      <button class="btn-delete" data-id="${comment.id}">Supprimer</button>
    </div>
    <div class="reply-form" id="reply-form-${comment.id}" style="display:none"></div>
    <div class="comment-replies">
      ${replies
        .map(
          (r) => `
        <div class="comment-item comment-item--reply">
          <div class="comment-header">
            <span class="comment-author">${escapeHtml(r.author)}</span>
            <span class="comment-date">${formatDate(r.created_at)}</span>
          </div>
          <p class="comment-content">${escapeHtml(r.content)}</p>
          <div class="comment-actions">
            <button class="btn-delete" data-id="${r.id}">Supprimer</button>
          </div>
        </div>
      `
        )
        .join("")}
    </div>
  `;

  el.querySelector<HTMLButtonElement>(".btn-reply")?.addEventListener("click", () => {
    const replyForm = el.querySelector<HTMLElement>(`#reply-form-${comment.id}`);
    if (!replyForm) return;
    replyForm.style.display = replyForm.style.display === "none" ? "block" : "none";
    if (replyForm.style.display === "block") {
      replyForm.innerHTML = buildCommentForm(true);
      replyForm
        .querySelector<HTMLFormElement>(".comment-form")
        ?.addEventListener("submit", (e) => {
          e.preventDefault();
          const form = e.target as HTMLFormElement;
          const author = (form.querySelector('[name="author"]') as HTMLInputElement).value.trim();
          const content = (form.querySelector('[name="content"]') as HTMLTextAreaElement).value.trim();
          if (!author || !content) return;
          addComment({ mediaId, mediaType, author, content, parentId: comment.id });
          reloadComments(container, mediaId, mediaType, []);
        });
    }
  });

  el.querySelector<HTMLButtonElement>(".btn-delete")?.addEventListener("click", (e) => {
    const id = (e.currentTarget as HTMLButtonElement).dataset.id ?? "";
    deleteComment(id);
    reloadComments(container, mediaId, mediaType, []);
  });

  el.querySelectorAll<HTMLButtonElement>(".comment-replies .btn-delete").forEach((btn) => {
    btn.addEventListener("click", () => {
      deleteComment(btn.dataset.id ?? "");
      reloadComments(container, mediaId, mediaType, []);
    });
  });

  return el;
}

function buildCommentForm(isReply = false): string {
  return `
    <form class="comment-form">
      <input
        type="text"
        name="author"
        placeholder="Votre pseudo"
        required
        class="comment-input"
        maxlength="50"
      />
      <textarea
        name="content"
        placeholder="${isReply ? "Votre réponse..." : "Votre commentaire..."}"
        required
        class="comment-textarea"
        rows="3"
        maxlength="1000"
      ></textarea>
      <button type="submit" class="btn-primary">
        ${isReply ? "Répondre" : "Publier"}
      </button>
    </form>
  `;
}

function reloadComments(
  container: HTMLElement,
  mediaId: number,
  mediaType: MediaType,
  tmdbReviews: Review[]
): void {
  renderComments(container, mediaId, mediaType, tmdbReviews);
}

export function renderComments(
  container: HTMLElement,
  mediaId: number,
  mediaType: MediaType,
  tmdbReviews: Review[]
): void {
  const localComments = getCommentsForMedia(mediaId, mediaType);
  const rootComments = localComments.filter((c) => c.parentId === null);
  const replies = localComments.filter((c) => c.parentId !== null);

  container.innerHTML = `
    <section class="comments-section">
      <h2 class="comments-title">Commentaires</h2>

      <div class="comments-new">
        <h3>Laisser un commentaire</h3>
        ${buildCommentForm()}
      </div>

      <div class="comments-list" id="comments-list"></div>
    </section>
  `;

  const form = container.querySelector<HTMLFormElement>(".comment-form");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const author = (form.querySelector('[name="author"]') as HTMLInputElement).value.trim();
    const content = (form.querySelector('[name="content"]') as HTMLTextAreaElement).value.trim();
    if (!author || !content) return;
    addComment({ mediaId, mediaType, author, content, parentId: null });
    form.reset();
    reloadComments(container, mediaId, mediaType, tmdbReviews);
  });

  const list = container.querySelector<HTMLElement>("#comments-list")!;

  // Render TMDB reviews (read-only)
  if (tmdbReviews.length > 0) {
    const tmdbSection = document.createElement("div");
    tmdbSection.className = "comments-tmdb";
    tmdbSection.innerHTML = `<h3 class="comments-subtitle">Avis TMDB</h3>`;
    tmdbReviews.forEach((review) => {
      const item = document.createElement("div");
      item.className = "comment-item";
      item.innerHTML = `
        <div class="comment-header">
          <span class="comment-author">${escapeHtml(review.author)}</span>
          <span class="comment-date">${formatDate(review.created_at)}</span>
          ${review.author_details.rating ? `<span class="comment-rating">★ ${review.author_details.rating}/10</span>` : ""}
        </div>
        <p class="comment-content">${escapeHtml(review.content.slice(0, 500))}${review.content.length > 500 ? "…" : ""}</p>
      `;
      tmdbSection.appendChild(item);
    });
    list.appendChild(tmdbSection);
  }

  // Render local comments
  if (rootComments.length > 0) {
    const localSection = document.createElement("div");
    localSection.className = "comments-local";
    localSection.innerHTML = `<h3 class="comments-subtitle">Commentaires locaux</h3>`;
    rootComments.forEach((comment) => {
      const commentReplies = replies.filter((r) => r.parentId === comment.id);
      const el = renderLocalComment(comment, commentReplies, container, mediaId, mediaType);
      localSection.appendChild(el);
    });
    list.appendChild(localSection);
  } else if (tmdbReviews.length === 0) {
    list.innerHTML = `<p class="comments-empty">Aucun commentaire pour le moment. Soyez le premier !</p>`;
  }
}
