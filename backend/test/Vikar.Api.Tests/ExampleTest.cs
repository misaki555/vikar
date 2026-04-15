namespace Vikar.Api.Tests;

using Xunit;
public class ExampleTest
{
    //Fact er en simpel test uden parametre/input
    [Fact]
    public void Test1()
    {
        Assert.Equal(1, 1);
    }

    //Theory bruger parametre/input
    [Theory]
    [InlineData(1,2,3)]
    public void Test2(int a, int b, int expected)
    {
        Assert.Equal(expected, a + b);
    }
}
