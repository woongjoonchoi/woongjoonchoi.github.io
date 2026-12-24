---
title: '블로그를 Jekyll로 옮기기'
description: 'Blog를 tistory에서 Jekyll로 옮긴 이유'
---

안녕하세요, Jekyll 블로그에 쓰는 첫 번째 글입니다. 저는 그동안 tistory에 CS 블로그를 써 왔습니다. 그런데 tistory는 CS 블로그를 쓰기에 불편하다고 생각해 왔습니다. 그렇다면 대안이 있을까요? 네, 바로 Jekyll입니다.

<!-- {: class="table-of-content"}
* TOC
{:toc} -->

---

## Jekyll이란?


## Jekyll로 github.io를 만드는 방법

### 처음부터 만들기

먼저 `ruby`와 `gem`을 설치합니다.

```bash
sudo apt-get install ruby-full
```
자세한 내용을 알고 싶다면 이 [link](https://www.ruby-lang.org/en/documentation/installation/)를 참고하시면 됩니다.

ruby full 환경을 설치하면 `ruby`와 `gem`이 함께 설치되는 것으로 알고 있습니다.

버전을 확인하면 제대로 설치되었는지 알 수 있습니다.
```bash
ruby -v
gem -v
```
그러면 다음과 같은 출력이 나옵니다.(버전은 다를 수 있습니다.)
```bash
ruby 2.7.0p0 (2019-12-25 ..)
3.1.2
```

이제 `jekyll`을 설치할 차례입니다.
```bash
gem install jekyll bundler
```
그러면 `jekyll` 사이트를 만들 수 있습니다.
```bash
jekyll new woongjoon.github.io
```
저는 이 사이트를 github 블로그로 사용할 것입니다. `blog` 디렉토리로 이동합니다.
그다음 아래 코드를 실행합니다.
```bash
bundle exec jekyll serve
```
이 코드를 처음 실행할 때는 `bundle exec`를 실행하지 않아도 됩니다.




### 템플릿을 Fork해서 만들기
## github.io 링크 만들기
먼저 `.gitignore`와 `README.md` 없이 새 repo를 만듭니다. repo 이름은 `username.github.io`로 지어야 합니다.
자신의 블로그 디렉토리(제 경우에는 woongjoonchoi.github.io)로 가서 `git init`을 실행합니다. repo에는 기존 디렉토리를 repo에 push하는 명령어가 나와 있습니다. 그 안내를 따라 하면 됩니다.
성공했다면 repo의 `Settings`로 갑니다. 그리고 `pages`를 클릭합니다.
![image](https://user-images.githubusercontent.com/50165842/139464390-1da7ebd4-c61d-41d6-944a-93e680d53aab.png)
![image](https://user-images.githubusercontent.com/50165842/139464599-048f69d9-3839-4219-8590-81bc709f8b02.png)
![image](https://user-images.githubusercontent.com/50165842/139464767-5e64ed6d-360e-4894-ba08-c21d716b2d9f.png)
이제 여러분의 github.io가 생겼습니다! Github에서 블로그를 편집할 수 있습니다!!

## Post 만들기

이제 간단한 post를 만들 수 있습니다.

제 경우에는 `woongjoon.github.io`에 `_posts`라는 디렉토리가 있습니다. 그 안에 `2021-10-29-welcome-to-jekyll.markdown`과 같은 이름의 post가 있습니다.
이것이 여러분의 첫 번째 post입니다.

정말 멋집니다.

`blog`에 글을 올릴 때는 몇 가지 규칙이 있습니다! post의 이름은 `YYYY-MM-DD-TITLE.md(또는 markdown)` 형식으로 지어야 합니다.
`힌트. post 이름의 날짜를 현재보다 미래로 지으면 post가 보이지 않습니다!!!`


## Front matter

블로그에 간단한 글을 올려 보면, 기대했던 것과 다르게 보일 것입니다.
Front matter를 설정해야 합니다. 제 생각에 Front matter는 `yaml` 또는 `json`입니다. `key-value` 형식입니다. 제 생각에는 configuration입니다.

Front matter는 다음과 같이 조정할 수 있습니다.

```
---
layout : "post"
title : "New title"
date:   2021-10-05 09:25:45 +0900
categories: cst
permalink : /:categories/:day/:year/:month/:title.html
---
```
그리고 사이트에 다시 들어가 보면 제 post의 주소는 `https://woongjoonchoi.github.io/cst/05/2021/10/welcome-to-jekyll.html`이 됩니다.

layout은 `page` , `home` 등으로 설정할 수 있습니다.



## Page 만들기

제 생각에 jekyll의 `page`는 `link`와 비슷합니다.

만드는 방법은 아주 쉽습니다. 기본으로 `About`이라는 page가 있습니다.
`woongjoonchoi.github.io` 디렉토리(제 경우)에 `about.md`라는 md 파일이 있습니다. 우리는 `CV`라는 page를 만들어 보겠습니다.

```
---

layout : "page"
title : CV

---

```
`woongjoonchoi.github.io`에 `CV.md` 파일을 만듭니다.

## Include

`CV`로 연결되는 header를 만들어 보겠습니다.

먼저 `_includes` 디렉토리를 만듭니다.

사이트의 theme은 기본값인 `minima`입니다.

그래서 [minima repo](https://github.com/jekyll/minima)에서 `header.html`을 가져옵니다.

minima repo의 `_includes` 디렉토리에서 `header.html`을 복사합니다. 그다음 자신의 `_includes` 디렉토리에 넣습니다.

```html
<header class="site-header">

  <div class="wrapper">
    {%- assign default_paths = site.pages | map: "path" -%}
    {%- assign page_paths = site.header_pages | default: default_paths -%}
    {%- assign titles_size = site.pages | map: 'title' | join: '' | size -%}
    <a class="site-title" rel="author" href="{{ "/" | relative_url }}">{{ site.title | escape }}</a>

    {%- if titles_size > 0 -%}
      <nav class="site-nav">
        <input type="checkbox" id="nav-trigger" class="nav-trigger" />
        <label for="nav-trigger">
          <span class="menu-icon">
            <svg viewBox="0 0 18 15" width="18px" height="15px">
              <path d="M18,1.484c0,0.82-0.665,1.484-1.484,1.484H1.484C0.665,2.969,0,2.304,0,1.484l0,0C0,0.665,0.665,0,1.484,0 h15.032C17.335,0,18,0.665,18,1.484L18,1.484z M18,7.516C18,8.335,17.335,9,16.516,9H1.484C0.665,9,0,8.335,0,7.516l0,0 c0-0.82,0.665-1.484,1.484-1.484h15.032C17.335,6.031,18,6.696,18,7.516L18,7.516z M18,13.516C18,14.335,17.335,15,16.516,15H1.484 C0.665,15,0,14.335,0,13.516l0,0c0-0.82,0.665-1.483,1.484-1.483h15.032C17.335,12.031,18,12.695,18,13.516L18,13.516z"/>
            </svg>
          </span>
        </label>

        <div class="trigger">
          {%- for path in page_paths -%}
            {%- assign my_page = site.pages | where: "path", path | first -%}
            {%- if my_page.title -%}
            <a class="page-link" href="{{ my_page.url | relative_url }}">{{ my_page.title | escape }}</a>
            {%- endif -%}
          {%- endfor -%}
        </div>
      </nav>
    {%- endif -%}
  </div>
</header>

```

이것이 minima repo에 있는 기본 html 파일입니다.

```html
          <div class="trigger">
            {%- for path in page_paths -%}
              {%- assign my_page = site.pages | where: "path", path | first -%}
              {%- if my_page.title != "CV" -%}
              <a class="page-link" href="{{ my_page.url | relative_url }}">{{ my_page.title | escape }}</a>
              {%- endif -%}
              {%- if my_page.title == "CV" -%}
              <a class="page-link" href="https://woongjoonchoi.github.io/resume-template/"> CV </a>
              {%- endif -%}
            {%- endfor -%}

            
          </div>

```
`trigger` class를 이렇게 변경합니다.

## portfolio page를 만드는 방법

이 [repo](https://github.com/jglovier/resume-template)를 다운로드합니다.
`Repo를 fork하지 마세요`
그다음 비어 있는 새 repository를 만듭니다. repo 이름은 상관없습니다. 새 repo에 표시되는 명령어를 실행합니다.

## portfolio page를 커스터마이징하는 방법


## References
[1] https://www.youtube.com/playlist?list=PLLAZ4kZ9dFpOPV5C5Ay0pHaa0RJFhcmcB  
[2] https://github.com/jglovier/resume-template  
[3] https://github.com/sproogen/modern-resume-theme
