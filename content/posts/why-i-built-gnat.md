---
title: "Why I Built Gnat: Most Software Doesn't Need the Bloat"
date: "2026-12-05"
excerpt: "My scraper once picked up the IP addresses of real people from an abandoned analytics project. That's why Gnat is small, private by design, and does without the heavy stack."
tags: ["Gnat", "Privacy", "Go", "Self-hosted"]
---

I was scraping the web one day when my scraper came back with something I wasn't looking for: the IP addresses of real people. They came from an analytics project that someone had abandoned. Nobody was maintaining it, nobody was watching it, and the visitor data was sitting out in the open.

Those people had visited a website, and they had no idea their addresses ended up in a database that anyone could scrape. The person who set it up had probably forgotten it existed. That stuck with me, and it's the reason I built Gnat.

## Privacy shouldn't depend on someone remembering

An analytics tool collects data about strangers. If you never store the sensitive part, it can't leak. So Gnat never stores the raw IP address. It uses the IP only in memory to make a salted, one-way hash for a rough count of unique visitors, and then throws the IP away. The salt changes every 24 hours, so the same visitor produces a different hash each day, and a hash can't be used to follow someone across days, even if the database leaked.

You still get useful numbers. You just don't get a pile of addresses that become someone else's problem the day you stop caring about the project.

## The size problem

When I looked at the alternatives, most of the self-hosted options I found were 100MB or more. Gnat is a single Go binary of around 10MB. It doesn't need Docker, a multi-service stack or an SDK for every language. You send events with a plain HTTP POST from any backend, and the dashboard is compiled into the binary, so there's nothing to install next to it.

In that small size it still does funnels, cohorts, retention curves, path analysis, CSV, JSON and SQL export, and an MCP server so AI agents can query your analytics directly. SQLite is the default and needs no setup. If you want a hosted database, Postgres works with a single connection string.

## Why the size matters

I'm not against frameworks. I'm against using them by default, before you've asked what the job needs. Analytics collects events, stores them, and shows answers. That isn't a job that needs a heavy stack.

Every extra piece in a project is something you have to update, secure and keep running. A big stack has more parts that can break, more places for data to end up, and more that gets abandoned. A small binary has fewer of all three. It's easier to read, easier to host cheaply, and easier to trust, because you can see everything it does.

For most software, I think the simplest tool that does the job beats the one with the longest feature list. Gnat is my attempt to show that for analytics.

## Try it

Gnat is open source and self-hosted: [github.com/var-raphael/Gnat](https://github.com/var-raphael/Gnat). One binary, one `.env` file, and your visitors' addresses never reach your database.
