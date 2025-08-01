#include<stdio.h>

#define MAX_P 10;
#define MAX_R 10;

int p,r;
int allocation [MAX_P][MAX_R];
int need [MAX_P][MAX_R];
int max [MAX_P][MAX_R];
int avai[MAX_R];
int safe[MAX_P];
int done[MAX_P];


void inputResoure()
{
    printf("enter value of p");
    scanf("%d",&p);
    printf("enter value of R");
    scanf("%d",&r);

    printf("enter the value of aalocated matrics");

    for(int i=0; i<p; i++)
    {
        for(int j=0;j<r;j++)
        {
            scanf("%d",&allocation[i][j]);
        }
    }

    printf("enter the value of max matrics ");

    for(int i=0; i<p; i++)
    {
        for(int j=0;j<r;j++)
        {
            scanf("%d",&max[i][j]);
        }
    }
    
    printf("enter the value of available ");

    for(int i=0;i<r;i++)
    {
      scanf("%d",avai[i]);
    }

    printf("calculate need matrics ");

    for(int i=0; i<p; i++)
    {
        for(int j=0;j<r;j++)
        {
            need[i][j]= max[i][j]-allocation[i][j];
        }
    }

}
