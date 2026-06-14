#!/bin/bash
cd /Users/ankul/steelbot/steelbot
git add .
git commit -m "${1:-update}"
git push
