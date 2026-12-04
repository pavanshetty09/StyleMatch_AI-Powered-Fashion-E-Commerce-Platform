@echo off
title StyleMatch Backend (MySQL Mode)
echo ====================================================
echo Starting StyleMatch Backend on Java 25 + MySQL 8+
echo ====================================================
set "PATH=D:\vibe_coding\stylematch\maven\apache-maven-3.9.9\bin;%PATH%"
cd /d "D:\vibe_coding\stylematch\backend"
"D:\vibe_coding\stylematch\maven\apache-maven-3.9.9\bin\mvn.cmd" -s "D:\vibe_coding\stylematch\maven\apache-maven-3.9.9\conf\settings.xml" spring-boot:run "-Dspring-boot.run.profiles=mysql"
pause
