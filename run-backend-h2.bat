@echo off
title StyleMatch Backend (In-Memory H2 Mode)
echo ====================================================
echo Starting StyleMatch Backend on Java 25 + H2 Database
echo ====================================================
set "PATH=D:\vibe_coding\stylematch\maven\apache-maven-3.9.9\bin;%PATH%"
cd /d "D:\vibe_coding\stylematch\backend"
"D:\vibe_coding\stylematch\maven\apache-maven-3.9.9\bin\mvn.cmd" -s "D:\vibe_coding\stylematch\maven\apache-maven-3.9.9\conf\settings.xml" spring-boot:run "-Dspring-boot.run.profiles=h2"
pause
