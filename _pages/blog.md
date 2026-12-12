---
layout: default
permalink: /blog/
title: Writing
nav: true
nav_order: 2
pagination:
  enabled: true
  collection: posts
  permalink: /page/:num/
  per_page: 20
  sort_field: date
  sort_reverse: true
  trail:
    before: 1 # The number of links before the current page
    after: 3 # The number of links after the current page
---

<div class="post">
  <header class="post-header">
    <h1 class="post-title">{{ site.blog_name }}</h1>
    <p class="post-description">{{ site.blog_description }}</p>
  </header>

  <article class="writing">
    {% include writing_nav.liquid %}
    {% include writing_list.liquid posts=paginator.posts %}
    {% include pagination.liquid %}
  </article>
</div>
